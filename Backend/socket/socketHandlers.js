// backend/socket/socketHandlers.js
import { Guard } from "../models/guard.model.js";
import { Client } from "../models/client.model.js";
import { GuardRequest } from "../models/guardRequest.model.js";
import { calculateTaskPrice } from "../utils/guardPricing.js";

export const registerSocketHandlers = (io) => {
  io.on("connection", (socket) => {
    console.log("⚡ New socket connected:", socket.id);

    // --------------------------
    // GUARD REGISTER
    // --------------------------
    socket.on("guard:register", async ({ guardId }) => {
      if (!guardId) return;
      try {
        socket.join(`guard:${guardId}`);
        socket.join("guards");

        await Guard.findByIdAndUpdate(guardId, {
          socketId: socket.id,
          status: "active",
        });

        socket.emit("guard:registered", { guardId, socketId: socket.id });
        console.log("🟢 Guard registered:", guardId, socket.id);
      } catch (err) {
        console.error("❌ Guard registration error:", err.message);
      }
    });

    // --------------------------
    // CLIENT REGISTER
    // --------------------------
    socket.on("client:register", async ({ clientId }) => {
      if (!clientId) return;
      try {
        socket.join(`client:${clientId}`);

        // Save socketId for client to handle reconnects
        await Client.findByIdAndUpdate(clientId, { socketId: socket.id });

        socket.emit("client:registered", { clientId, socketId: socket.id });
        console.log("🟢 Client registered:", clientId, socket.id);
      } catch (err) {
        console.error("❌ Client register error:", err.message);
      }
    });

    // --------------------------
    // CLIENT CREATE REQUEST
    // --------------------------
    socket.on("client:createRequest", async (requestData) => {
      try {
        if (!requestData?.clientId) {
          return socket.emit("client:requestFailed", {
            error: "clientId missing in requestData",
          });
        }

        const pricing = calculateTaskPrice({
          days: requestData.days,
          shift: requestData.shift,
          priority: requestData.priority,
        });

        const payload = { ...requestData, client: requestData.clientId, pricing };
        delete payload.clientId;

        const requestDoc = await GuardRequest.create(payload);

        const clientDoc = await Client.findById(requestDoc.client).select(
          "fullname email phone"
        );

        const clientDetails = clientDoc
          ? {
              _id: clientDoc._id,
              fullname: clientDoc.fullname,
              email: clientDoc.email,
              phone: clientDoc.phone,
            }
          : {
              _id: requestDoc.client,
              fullname: { firstname: "Unknown", lastname: "" },
              email: "",
              phone: "",
            };

        const request = { ...requestDoc.toObject(), clientDetails };

        io.to(`client:${requestDoc.client}`).emit("client:requestCreated", {
          request,
          message: "Request created successfully",
        });

        io.to("guards").emit("guard:newRequest", { request });
        console.log("📤 guard:newRequest emitted:", requestDoc._id);
      } catch (err) {
        console.error("❌ client:createRequest error:", err.message);
        socket.emit("client:requestFailed", { error: err.message });
      }
    });

    // --------------------------
    // GUARD ACCEPT REQUEST
    // --------------------------
    socket.on("guard:acceptRequest", async ({ guardId, requestId }) => {
      try {
        if (!guardId || !requestId) return;

        const requestDoc = await GuardRequest.findById(requestId).populate("client");
        if (!requestDoc) return;

        const guardDoc = await Guard.findById(guardId);
        if (!guardDoc) return;

        requestDoc.assignedGuards = requestDoc.assignedGuards || [];
        if (!requestDoc.assignedGuards.includes(guardDoc._id)) {
          requestDoc.assignedGuards.push(guardDoc._id);
        }

        requestDoc.status = "pendingClient";
        await requestDoc.save();

        await requestDoc.populate("assignedGuards", "fullname phone rating");

        socket.emit("guard:pendingClient", { request: requestDoc });
        io.to(`client:${requestDoc.client._id.toString()}`).emit(
          "client:guardAccepted",
          { request: requestDoc }
        );

        console.log(`📤 Guard ${guardId} accepted request ${requestId}`);
      } catch (err) {
        console.error("❌ guard:acceptRequest error:", err.message);
      }
    });

    // --------------------------
    // CLIENT CONFIRM / REJECT
    // --------------------------
    socket.on(
      "client:confirmRequest",
      async ({ clientId, requestId, accepted, guardId }) => {
        try {
          if (!clientId || !requestId) return;

          const requestDoc = await GuardRequest.findById(requestId).populate("assignedGuards");
          if (!requestDoc || !requestDoc.assignedGuards?.length) return;

          if (accepted && guardId) {
            requestDoc.confirmedGuard = guardId;
            requestDoc.status = "in_progress";
            await requestDoc.save();

            await requestDoc.populate({
              path: "confirmedGuard",
              select: "fullname phone rating",
            });

            io.to(`guard:${guardId}`).emit("guard:requestAccepted", {
              request: requestDoc,
            });

            requestDoc.assignedGuards.forEach((g) => {
              if (g._id.toString() !== guardId.toString()) {
                io.to(`guard:${g._id}`).emit("guard:requestRemoved", {
                  requestId: requestDoc._id,
                });
              }
            });

            console.log(`✅ Client confirmed request: ${requestId} for guard ${guardId}`);
          } else {
            requestDoc.confirmedGuard = null;
            requestDoc.status = "cancelled";
            await requestDoc.save();

            requestDoc.assignedGuards.forEach((g) => {
              io.to(`guard:${g._id}`).emit("guard:requestRemoved", {
                requestId: requestDoc._id,
              });
            });

            console.log(`❌ Client rejected request: ${requestId}`);
          }

          io.to(`client:${clientId}`).emit("client:requestUpdated", {
            request: requestDoc,
          });
        } catch (err) {
          console.error("❌ client:confirmRequest error:", err.message);
        }
      }
    );

    // --------------------------
    // GUARD MARK TASK AS COMPLETED
    // --------------------------
    socket.on("guard:taskCompleted", async ({ guardId, requestId }) => {
      try {
        if (!guardId || !requestId) return;

        const requestDoc = await GuardRequest.findById(requestId).populate("client");
        if (!requestDoc) return;

        requestDoc.status = "completed_by_guard";
        await requestDoc.save();

        io.to(`client:${requestDoc.client._id.toString()}`).emit(
          "client:taskCompletedByGuard",
          { request: requestDoc, message: `Guard ${guardId} has marked this task as completed.` }
        );

        io.to(`guard:${guardId}`).emit("guard:taskCompletedConfirmed", {
          request: requestDoc,
          message: "Task marked complete successfully",
        });

        console.log(`✅ Guard ${guardId} completed request ${requestId}`);
      } catch (err) {
        console.error("❌ guard:taskCompleted error:", err.message);
      }
    });

    // --------------------------
    // DISCONNECT
    // --------------------------
    socket.on("disconnect", async () => {
      try {
        // Guard disconnect
        const guard = await Guard.findOne({ socketId: socket.id });
        if (guard) {
          await Guard.findByIdAndUpdate(guard._id, { $unset: { socketId: "" }, status: "inactive" });
          console.log("🟠 Guard disconnected:", guard._id.toString());
        }

        // Client disconnect
        const client = await Client.findOne({ socketId: socket.id });
        if (client) {
          await Client.findByIdAndUpdate(client._id, { $unset: { socketId: "" } });
          console.log("🟡 Client disconnected:", client._id.toString());
        }
      } catch (err) {
        console.error("❌ Error clearing socketId on disconnect:", err.message);
      }
    });
  });
};