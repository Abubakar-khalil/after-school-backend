
const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Homepage route
app.get("/", (req, res) => {
  res.send("After-School Lessons API is running!");
});

// API test route
app.get("/api", (req, res) => {
  res.json({
    message: "Welcome to the After-School Lessons API",
    status: "Success"
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
