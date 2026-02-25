import http from "http";
import dotenv from "dotenv";
dotenv.config();

import app from "./app.js";
import db from "./Db/db.js";
import { initSocket } from "./socket/index.js";

const server = http.createServer(app);

db().then(() => {
  console.log("Database ready.");

  // init socket once
  initSocket(server);

  server.listen(process.env.PORT || 4000, () => {
    console.log(`Server running on port ${process.env.PORT || 4000}`);
  });
});
