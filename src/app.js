const express = require("express");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const connectDB = require("./db");
const authRoutes = require("./routes/auth");
const taskRoutes = require("./routes/tasks");
const errorHandler = require("./middleware/errorHandler");
const path = require("path");
require("dotenv").config();

const app = express();
app.use(express.json());
app.use(helmet());

app.use(express.static(path.join(__dirname, "../public")));

const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  message: { error: "Too many requests, try later" }
});

(async () => {
  try {
    const db = await connectDB();
    app.use("/auth", limiter, authRoutes(db));
    app.use("/tasks", taskRoutes(db));
    app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "../public/index.html"));
});
    app.use(errorHandler);
    const port = process.env.PORT || 3000;
    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });
  } catch (err) {
    console.error(err);
  }
})();
