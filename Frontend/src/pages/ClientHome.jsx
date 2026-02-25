// src/pages/ClientHome.jsx
import React, { useMemo, useState, useEffect, useContext } from "react";

// Layout Components
import ClientTopbar from "../components/client/ClientTopbar";
import ClientSidebar from "../components/client/ClientSidebar";

// Dashboard Components
import ClientHero from "../components/client/ClientHero";
import ClientStatsGrid from "../components/client/ClientStatsGrid";
import ClientTaskFilters from "../components/client/ClientTaskFilters";
import ClientTasksGrid from "../components/client/ClientTasksGrid";
import ClientTasksList from "../components/client/ClientTasksList";

// Modals / Drawers
import CreateTaskModal from "../components/client/CreateTaskModal";
import TaskDetailsDrawer from "../components/client/TaskDetailsDrawer";
import ClientConfirmationModal from "../components/client/ClientConfirmationModal";
import ClientPaymentModal from "../components/client/ClientPaymentModal";

// Optional Panels
import ClientNotificationsPanel from "../components/client/ClientNotificationsPanel";
import ClientWalletPanel from "../components/client/ClientWalletPanel";
import ClientSupportPanel from "../components/client/ClientSupportPanel";
import ClientSettingsPanel from "../components/client/ClientSettingsPanel";
import ClientProfilePanel from "../components/client/ClientProfilePanel";

// Context
import { ClientDataContext } from "../context/ClientContext";

// Socket
import clientSocket, { clientCreateRequest, confirmGuardRequest } from "../socket/clientSocket";

// API
import api from "../api/axios";

export default function ClientHome() {
  const { tasks, setTasks, client } = useContext(ClientDataContext);

  const [activePage, setActivePage] = useState("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [taskView, setTaskView] = useState("grid");
  const [createTaskOpen, setCreateTaskOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  const [confirmationOpen, setConfirmationOpen] = useState(false);
  const [pendingConfirmation, setPendingConfirmation] = useState(null);

  const [completionConfirmationOpen, setCompletionConfirmationOpen] = useState(false);
  const [pendingCompletion, setPendingCompletion] = useState(null);

  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [pendingPaymentTask, setPendingPaymentTask] = useState(null);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [priority, setPriority] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  const clientId = client?._id || localStorage.getItem("clientId");
  const TASKS_KEY = `tasks_${clientId}`;
  const SELECTED_TASK_KEY = `selectedTask_${clientId}`;

  // =========================
  // UTIL: Normalize guards
  // =========================
  const normalizeTask = (taskObj) => {
    const prevTask = tasks.find((t) => t._id === taskObj._id);

    const assignedGuards = Array.isArray(taskObj.assignedGuards)
      ? taskObj.assignedGuards.map((g, idx) => {
          if (typeof g === "object") {
            return {
              _id: g._id ?? null,
              fullname: g.fullname ?? { firstname: "-", lastname: "-" },
              phone: g.phone ?? "-",
              rating: g.rating ?? prevTask?.assignedGuards?.[idx]?.rating ?? 0,
            };
          } else {
            const prevGuard = prevTask?.assignedGuards?.find((pg) => pg._id === g);
            return {
              _id: g,
              fullname: prevGuard?.fullname ?? { firstname: "-", lastname: "-" },
              phone: prevGuard?.phone ?? "-",
              rating: prevGuard?.rating ?? 0,
            };
          }
        })
      : [];

    const confirmedGuard =
      taskObj.confirmedGuard && typeof taskObj.confirmedGuard === "object"
        ? taskObj.confirmedGuard
        : prevTask?.confirmedGuard || null;

    return { ...taskObj, assignedGuards, confirmedGuard };
  };

  // =========================
  // LOAD FROM LOCALSTORAGE
  // =========================
  useEffect(() => {
    if (!clientId) return;

    const savedTasks = localStorage.getItem(TASKS_KEY);
    if (savedTasks) {
      try {
        const parsed = JSON.parse(savedTasks);
        setTasks(parsed.map(normalizeTask));
      } catch (err) {
        console.error("Failed to parse saved tasks", err);
      }
    }

    const savedSelectedTask = localStorage.getItem(SELECTED_TASK_KEY);
    if (savedSelectedTask) {
      try {
        const parsedTask = JSON.parse(savedSelectedTask);
        setSelectedTask(normalizeTask(parsedTask));
      } catch (err) {
        console.error("Failed to parse selected task", err);
      }
    }
  }, [clientId, setTasks]);

  // =========================
  // PERSIST TASKS & SELECTED TASK
  // =========================
  useEffect(() => {
    if (!clientId) return;
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
    if (selectedTask) localStorage.setItem(SELECTED_TASK_KEY, JSON.stringify(selectedTask));
    else localStorage.removeItem(SELECTED_TASK_KEY);
  }, [tasks, selectedTask, clientId]);

  // =========================
  // SOCKET EVENTS
  // =========================
  useEffect(() => {
    if (!clientId) return;

    const handleRequestUpdated = ({ request }) => {
      if (!request?._id) return;
      const normalized = normalizeTask(request);
      setTasks((prev) => prev.map((t) => (t._id === normalized._id ? normalized : t)));
      setSelectedTask((prev) => (prev?._id === normalized._id ? normalized : prev));
    };

    const handleRequestCreated = ({ request }) => {
      if (!request?._id) return;
      const normalized = normalizeTask(request);
      setTasks((prev) => [normalized, ...prev.filter((t) => t._id !== normalized._id)]);
    };

    const handleGuardAccepted = ({ request }) => {
      if (!request?._id) return;
      const normalized = normalizeTask(request);
      setTasks((prev) => prev.map((t) => (t._id === normalized._id ? normalized : t)));
      setSelectedTask((prev) => (prev?._id === normalized._id ? normalized : prev));
      if (pendingConfirmation?._id === normalized._id) {
        setConfirmationOpen(false);
        setPendingConfirmation(null);
      }
    };

    const handleTaskCompletedByGuard = ({ request }) => {
      if (!request?._id) return;
      const normalized = normalizeTask(request);
      setTasks((prev) =>
        prev.map((t) =>
          t._id === normalized._id ? { ...normalized, status: "completed_by_guard" } : t
        )
      );
      setSelectedTask((prev) =>
        prev?._id === normalized._id ? { ...normalized, status: "completed_by_guard" } : prev
      );

      setPendingCompletion(normalized);
      setCompletionConfirmationOpen(true);
    };

    clientSocket.on("client:requestUpdated", handleRequestUpdated);
    clientSocket.on("client:requestCreated", handleRequestCreated);
    clientSocket.on("client:guardAccepted", handleGuardAccepted);
    clientSocket.on("client:taskCompletedByGuard", handleTaskCompletedByGuard);

    return () => {
      clientSocket.off("client:requestUpdated", handleRequestUpdated);
      clientSocket.off("client:requestCreated", handleRequestCreated);
      clientSocket.off("client:guardAccepted", handleGuardAccepted);
      clientSocket.off("client:taskCompletedByGuard", handleTaskCompletedByGuard);
    };
  }, [clientId, tasks, pendingConfirmation]);

  // =========================
  // FILTER & SORT TASKS
  // =========================
  const filteredTasks = useMemo(() => {
    let data = [...tasks];
    if (search.trim()) {
      const q = search.toLowerCase();
      data = data.filter(
        (t) =>
          (t.location || "").toLowerCase().includes(q) ||
          (t.description || "").toLowerCase().includes(q)
      );
    }
    if (status !== "all") data = data.filter((t) => t.status === status);
    if (priority !== "all") data = data.filter((t) => t.priority === priority);

    switch (sortBy) {
      case "newest":
        data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case "oldest":
        data.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        break;
      case "priceHigh":
        data.sort((a, b) => (b.pricing?.total || 0) - (a.pricing?.total || 0));
        break;
      case "priceLow":
        data.sort((a, b) => (a.pricing?.total || 0) - (b.pricing?.total || 0));
        break;
      case "priorityHigh":
        const order = { high: 3, medium: 2, low: 1 };
        data.sort((a, b) => (order[b.priority] || 0) - (order[a.priority] || 0));
        break;
    }
    return data;
  }, [tasks, search, status, priority, sortBy]);

  const confirmedTasks = useMemo(() => filteredTasks.filter((t) => t.confirmedGuard), [filteredTasks]);
  const assignedTasks = useMemo(
    () => filteredTasks.filter((t) => !t.confirmedGuard && t.assignedGuards?.length > 0),
    [filteredTasks]
  );
  const pendingTasks = useMemo(
    () => filteredTasks.filter((t) => !t.confirmedGuard && (!t.assignedGuards?.length || t.assignedGuards.length === 0)),
    [filteredTasks]
  );

  // =========================
  // CONFIRM GUARD
  // =========================
  const handleConfirmGuard = (taskId, guardId) => {
    if (!clientId) return;
    confirmGuardRequest({ clientId, requestId: taskId, guardId, accepted: true });

    setTasks((prev) =>
      prev.map((t) =>
        t._id === taskId
          ? {
              ...t,
              confirmedGuard: t.assignedGuards.find((g) => g._id === guardId),
              status: "in_progress",
            }
          : t
      )
    );

    setSelectedTask((prev) =>
      prev?._id === taskId
        ? {
            ...prev,
            confirmedGuard: prev.assignedGuards.find((g) => g._id === guardId),
            status: "in_progress",
          }
        : prev
    );

    setConfirmationOpen(false);
    setPendingConfirmation(null);
  };

  // =========================
  // CONFIRM COMPLETION & PAYMENT
  // =========================
  const handleConfirmCompletion = (taskId) => {
    if (!clientId || !pendingCompletion) return;
    confirmGuardRequest({ clientId, requestId: taskId, completed: true });

    setTasks((prev) =>
      prev.map((t) => (t._id === taskId ? { ...t, status: "completed" } : t))
    );

    setSelectedTask((prev) =>
      prev?._id === taskId ? { ...prev, status: "completed" } : prev
    );

    setCompletionConfirmationOpen(false);
    setPendingCompletion(null);

    const task = tasks.find((t) => t._id === taskId);
    setPendingPaymentTask(task);
    setPaymentModalOpen(true);
  };

// =========================
// HANDLE PAYMENT & RATING
// =========================
const handlePayment = async ({ method, rating }) => {
  if (!pendingPaymentTask?._id) return;

  const guardId = pendingPaymentTask?.confirmedGuard?._id;
  // Ensure rating is a number between 1 and 5
  const validRating = Number(rating);
  if (isNaN(validRating) || validRating < 1 || validRating > 5) {
    console.warn("⚠️ Invalid rating provided, skipping rating submission:", rating);
  } else if (guardId) {
    try {
      const res = await fetch("http://localhost:4000/guards/rate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guardId, rating: validRating }),
      });

      if (!res.ok) throw new Error("Failed to submit rating");

      console.log("✅ Rating successfully sent to server:", validRating);

      // Update task in context
      const updatedTask = {
        ...pendingPaymentTask,
        confirmedGuard: {
          ...pendingPaymentTask.confirmedGuard,
          rating: validRating,
        },
        assignedGuards: pendingPaymentTask.assignedGuards.map((g) =>
          g._id === guardId ? { ...g, rating: validRating } : g
        ),
      };

      setTasks((prev) =>
        prev.map((t) => (t._id === updatedTask._id ? updatedTask : t))
      );

      setSelectedTask((prev) =>
        prev?._id === updatedTask._id ? updatedTask : prev
      );

      console.log("📝 Task updated in context with new rating");
    } catch (error) {
      console.error("❌ Error submitting rating:", error);
    }
  }

  // Close modal after payment
  setPaymentModalOpen(false);
  setPendingPaymentTask(null);
};

  // =========================
  // RENDER DASHBOARD & MAIN
  // =========================
  const renderDashboard = () => (
    <div className="space-y-8">
      <ClientHero onCreateTask={() => setCreateTaskOpen(true)} />
      <ClientStatsGrid tasks={tasks} />
      <ClientTaskFilters
        search={search}
        setSearch={setSearch}
        status={status}
        setStatus={setStatus}
        priority={priority}
        setPriority={setPriority}
        sortBy={sortBy}
        setSortBy={setSortBy}
        taskView={taskView}
        setTaskView={setTaskView}
      />

      {confirmedTasks.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-emerald-400">Confirmed / In Progress</h2>
          {taskView === "grid" ? (
            <ClientTasksGrid tasks={confirmedTasks} onOpenTask={setSelectedTask} />
          ) : (
            <ClientTasksList tasks={confirmedTasks} onOpenTask={setSelectedTask} />
          )}
        </div>
      )}

      {assignedTasks.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-cyan-400">Guards Assigned / Awaiting Your Confirmation</h2>
          {taskView === "grid" ? (
            <ClientTasksGrid tasks={assignedTasks} onOpenTask={setSelectedTask} />
          ) : (
            <ClientTasksList tasks={assignedTasks} onOpenTask={setSelectedTask} />
          )}
        </div>
      )}

      {pendingTasks.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-white/70">Pending / No Guards Assigned</h2>
          {taskView === "grid" ? (
            <ClientTasksGrid tasks={pendingTasks} onOpenTask={setSelectedTask} />
          ) : (
            <ClientTasksList tasks={pendingTasks} onOpenTask={setSelectedTask} />
          )}
        </div>
      )}
    </div>
  );

  const renderMain = () => {
    switch (activePage) {
      case "dashboard": return renderDashboard();
      case "notifications": return <ClientNotificationsPanel />;
      case "wallet": return <ClientWalletPanel />;
      case "support": return <ClientSupportPanel />;
      case "settings": return <ClientSettingsPanel />;
      case "profile": return <ClientProfilePanel />;
      default:
        return <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-white">
          <h2 className="text-xl font-semibold">Coming soon</h2>
        </div>;
    }
  };

  return (
    <div className="min-h-screen bg-[#070A12] text-white">
      {/* Background effects */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-0 h-[520px] w-[520px] rounded-full bg-purple-600/20 blur-[120px]" />
        <div className="absolute top-10 right-0 h-[520px] w-[520px] rounded-full bg-cyan-500/20 blur-[120px]" />
        <div className="absolute bottom-0 left-1/3 h-[520px] w-[520px] rounded-full bg-emerald-500/10 blur-[120px]" />
      </div>

      <div className="relative flex">
        <ClientSidebar
          collapsed={sidebarCollapsed}
          setCollapsed={setSidebarCollapsed}
          activePage={activePage}
          setActivePage={setActivePage}
        />
        <div className="flex min-h-screen flex-1 flex-col">
          <ClientTopbar
            onCreateTask={() => setCreateTaskOpen(true)}
            activePage={activePage}
            sidebarCollapsed={sidebarCollapsed}
            setSidebarCollapsed={setSidebarCollapsed}
          />
          <main className="mx-auto w-full max-w-7xl px-4 pb-20 pt-6 sm:px-6 lg:px-8">
            {renderMain()}
          </main>
        </div>
      </div>

      {/* Modals */}
      <CreateTaskModal
        open={createTaskOpen}
        onClose={() => setCreateTaskOpen(false)}
        onSubmit={(payload) => {
          clientCreateRequest({
            clientId,
            location: payload.location,
            description: payload.description,
            days: payload.days,
            shift: payload.shift,
            priority: payload.priority,
            guardsNeeded: 1,
          });
          setCreateTaskOpen(false);
        }}
      />

      <TaskDetailsDrawer
        task={selectedTask}
        onClose={() => setSelectedTask(null)}
        onConfirmGuard={handleConfirmGuard}
      />

      <ClientConfirmationModal
        open={confirmationOpen}
        request={pendingConfirmation}
        onClose={() => { setConfirmationOpen(false); setPendingConfirmation(null); }}
        onConfirm={() => pendingConfirmation && handleConfirmGuard(
          pendingConfirmation._id,
          pendingConfirmation.assignedGuards[0]?._id
        )}
      />

      <ClientConfirmationModal
        open={completionConfirmationOpen}
        request={pendingCompletion}
        title="Task Completed"
        description="Your guard has marked this task as completed. Please confirm that the task is indeed completed."
        confirmText="Confirm Completion"
        rejectText="Cancel"
        onClose={() => { setCompletionConfirmationOpen(false); setPendingCompletion(null); }}
        onConfirm={() => pendingCompletion && handleConfirmCompletion(pendingCompletion._id)}
      />

      <ClientPaymentModal
        open={paymentModalOpen}
        task={pendingPaymentTask}
        onClose={() => { setPaymentModalOpen(false); setPendingPaymentTask(null); }}
        onPay={handlePayment}
      />
    </div>
  );
}
