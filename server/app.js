import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import pinoHttp from "pino-http";
import fileUpload from "express-fileupload";
import { dbConnection } from "./database/dbConnection.js";
import { errorMiddleware } from "./middlewares/error.js";
import { logger } from "./utils/logger.js";
import authRouter from "./routes/authRouter.js";
import userRouter from "./routes/userRouter.js";
import taskRouter from "./routes/taskRouter.js";
import lectureRouter from "./routes/lectureRouter.js";
import attendanceRouter from "./routes/attendanceRouter.js";
import institutionRouter from "./routes/institutionRouter.js";
import adminRouter from "./routes/adminRouter.js";
import parentRouter from "./routes/parentRouter.js";
import idCardRouter from "./routes/idCardRouter.js";
import noticeRouter from "./routes/noticeRouter.js";

dotenv.config({ path: "./config/config.env" });

const app = express();
const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:3000")
  .split(",")
  .map((o) => o.trim());

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(pinoHttp({ logger, autoLogging: { ignore: (req) => req.url === "/health" } }));
app.use(
  cors({
    origin: allowedOrigins,
    methods: ["GET", "PUT", "PATCH", "DELETE", "POST", "OPTIONS"],
    credentials: true,
  })
);
app.use(
  "/api/v1/auth",
  rateLimit({ windowMs: 15 * 60 * 1000, max: 120, standardHeaders: true, legacyHeaders: false })
);

app.use(cookieParser());
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(fileUpload({ useTempFiles: true, tempFileDir: "/tmp/" }));

app.get("/health", (req, res) => {
  res.status(200).json({ success: true, service: "erp-server" });
});

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/user", userRouter);
app.use("/api/v1/task", taskRouter);
app.use("/api/v1/lecture", lectureRouter);
app.use("/api/v1/attendance", attendanceRouter);
app.use("/api/v1/institution", institutionRouter);
app.use("/api/v1/admin", adminRouter);
app.use("/api/v1/parent", parentRouter);
app.use("/api/v1/id-card", idCardRouter);
app.use("/api/v1/notice", noticeRouter);

if (process.env.NODE_ENV !== "test") {
  dbConnection();
}

app.use(errorMiddleware);

export default app;
