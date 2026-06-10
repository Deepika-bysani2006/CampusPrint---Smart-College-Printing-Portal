import http from "http";
import { Server } from "socket.io";
import { app } from "./app.js";
import { connectDb } from "./config/db.js";
import { ensureAdmin } from "./controllers/admin.controller.js";
import { startCleanupJob } from "./jobs/cleanupFiles.js";

const port = process.env.PORT || 8080;
const server = http.createServer(app);

export const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true
  }
});

io.on("connection", (socket) => {
  socket.on("join:shop", (shopId) => socket.join(`shop:${shopId}`));
  socket.on("join:user", (userId) => socket.join(`user:${userId}`));
  socket.on("join:admin", () => socket.join("admin"));
});

app.set("io", io);
await connectDb();
await ensureAdmin();
startCleanupJob();

server.listen(port, () => {
  console.log(`CampusPrint API running on ${port}`);
});
