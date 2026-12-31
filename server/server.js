import http from "http";
import { Server as SocketServer } from "socket.io";
import cloudinary from "cloudinary";
import app from "./app.js";
import { logger } from "./utils/logger.js";

cloudinary.v2.config({
  cloud_name: process.env.CLOUDINARY_CLIENT_NAME,
  api_key: process.env.CLOUDINARY_CLIENT_API,
  api_secret: process.env.CLOUDINARY_CLIENT_SECRET,
});

const server = http.createServer(app);
const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:3000")
  .split(",")
  .map((o) => o.trim());

const io = new SocketServer(server, {
  cors: { origin: allowedOrigins, credentials: true },
});

io.on("connection", (socket) => {
  socket.on("join:institution", (institutionId) => {
    if (institutionId) socket.join(`inst:${institutionId}`);
  });
  socket.on("join:user", (userId) => {
    if (userId) socket.join(`user:${userId}`);
  });
});

app.set("io", io);

const port = Number(process.env.PORT) || 4000;
server.listen(port, () => {
  logger.info(`Server & Socket.IO listening on port ${port}`);
});
