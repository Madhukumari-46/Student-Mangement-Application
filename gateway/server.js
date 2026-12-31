import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { createProxyMiddleware } from "http-proxy-middleware";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:3000";
const DEFAULT_TARGET = process.env.CORE_SERVICE_URL || "http://localhost:4000";

const services = [
  { name: "auth-service", prefix: "/api/v1/auth", target: process.env.AUTH_SERVICE_URL || DEFAULT_TARGET },
  { name: "user-service", prefix: "/api/v1/user", target: process.env.USER_SERVICE_URL || DEFAULT_TARGET },
  { name: "task-service", prefix: "/api/v1/task", target: process.env.TASK_SERVICE_URL || DEFAULT_TARGET },
  { name: "lecture-service", prefix: "/api/v1/lecture", target: process.env.LECTURE_SERVICE_URL || DEFAULT_TARGET },
  { name: "attendance-service", prefix: "/api/v1/attendance", target: process.env.ATTENDANCE_SERVICE_URL || DEFAULT_TARGET },
  { name: "institution-service", prefix: "/api/v1/institution", target: process.env.INSTITUTION_SERVICE_URL || DEFAULT_TARGET },
  { name: "admin-service", prefix: "/api/v1/admin", target: process.env.ADMIN_SERVICE_URL || DEFAULT_TARGET },
  { name: "parent-service", prefix: "/api/v1/parent", target: process.env.PARENT_SERVICE_URL || DEFAULT_TARGET },
  { name: "id-card-service", prefix: "/api/v1/id-card", target: process.env.ID_CARD_SERVICE_URL || DEFAULT_TARGET },
  { name: "notice-service", prefix: "/api/v1/notice", target: process.env.NOTICE_SERVICE_URL || DEFAULT_TARGET },
];

const allowedOrigins = FRONTEND_URL.split(",").map((origin) => origin.trim());
app.use(
  cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    credentials: true,
  })
);

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    service: "api-gateway",
    services: services.map(({ name, prefix, target }) => ({ name, prefix, target })),
  });
});

for (const service of services) {
  app.use(
    createProxyMiddleware({
      pathFilter: service.prefix,
      target: service.target,
      changeOrigin: true,
      xfwd: true,
      on: {
        error: (err, req, res) => {
          console.error(`[gateway] ${service.name} error:`, err.message);
          if (!res.headersSent) {
            res.status(502).json({ success: false, message: `${service.name} is unavailable` });
          }
        },
      },
    })
  );
}

const wsProxy = createProxyMiddleware({
  pathFilter: "/socket.io",
  target: process.env.SOCKET_SERVICE_URL || DEFAULT_TARGET,
  changeOrigin: true,
  ws: true,
});
app.use(wsProxy);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found on API gateway: ${req.method} ${req.originalUrl}`,
  });
});

const server = app.listen(PORT, () => {
  console.log(`API Gateway listening on port ${PORT} (${services.length} services + WebSockets)`);
});
server.on("upgrade", wsProxy.upgrade);
