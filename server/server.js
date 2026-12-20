require("dotenv").config();

const cors = require("cors");
const express = require("express");
const authRoutes = require("./routes/authRoutes");
const taskRoutes = require("./routes/taskRoutes");
const subjectRoutes = require("./routes/subjectRoutes");
const statsRoutes = require("./routes/statsRoutes");
const requestLogger = require("./middleware/logger");
const { errorHandler, notFoundHandler } = require("./middleware/errorHandler");
const { connectDatabase } = require("./config/database");

const app = express();
const port = process.env.PORT || 5000;
const allowedOrigins = new Set(
  (process.env.CORS_ORIGIN ||
    "http://localhost:5173,http://127.0.0.1:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has("*") || allowedOrigins.has(origin)) {
        return callback(null, true);
      }
      const error = new Error("Origin is not allowed by CORS");
      error.statusCode = 403;
      return callback(error);
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
app.use(requestLogger);
app.use(express.json());

app.get("/api/health", (request, response) => {
  response.status(200).json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/subjects", subjectRoutes);
app.use("/api/stats", statsRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

if (require.main === module) {
  connectDatabase()
    .then(() => {
      app.listen(port, () => {
        console.log(`StudyAI server listening on http://localhost:${port}`);
      });
    })
    .catch((error) => {
      console.error("Unable to connect to MongoDB.", error);
      process.exitCode = 1;
    });
}

module.exports = app;
