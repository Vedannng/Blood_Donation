require("dotenv").config();
require("./db"); // Initialize MongoDB Connection
const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// Request Logger Middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
  next();
});

const donorRoutes = require("./routes/donor");
const requestRoutes = require("./routes/request");
const authRoutes = require("./routes/auth");
const hospitalRoutes = require("./routes/hospital");
const matchRoutes = require("./routes/match");
const path = require("path");

// Serve frontend build files from the backend (making it a unified fullstack app)
app.use(express.static(path.join(__dirname, "../frontend")));

app.use("/donor", donorRoutes);
app.use("/request", requestRoutes);
app.use("/auth", authRoutes);
app.use("/hospital", hospitalRoutes);
app.use("/match", matchRoutes);

app.listen(5000, () => {
  console.log("🚀 Server running on http://localhost:5000");
});