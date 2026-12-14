require("dotenv").config();

const cors = require("cors");
const express = require("express");

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (request, response) => {
  response.status(200).json({ status: "ok" });
});

if (require.main === module) {
  app.listen(port, () => {
    console.log(`StudyAI server listening on http://localhost:${port}`);
  });
}

module.exports = app;
