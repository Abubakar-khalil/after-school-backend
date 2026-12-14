```javascript
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const { MongoClient } = require("mongodb");

const lessonsRoutes = require("./routes/lessons");
const bookingsRoutes = require("./routes/bookings");

const app = express();
const PORT = process.env.PORT || 3000;

// Logger Middleware
app.use((req, res, next) => {
  const startTime = Date.now();

  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);

  res.on("finish", () => {
    const duration = Date.now() - startTime;

    console.log(`Response: ${res.statusCode} - ${duration}ms`);
  });

  next();
});

// Other Middleware
app.use(cors());
app.use(express.json());

// Static image middleware
app.use("/images", express.static(path.join(__dirname, "public", "images")));

// MongoDB connection
const client = new MongoClient(process.env.MONGODB_URI);

async function startServer() {
  try {
    // Connect to MongoDB Atlas
    await client.connect();

    console.log("Connected to MongoDB Atlas successfully!");

    // Select database
    const db = client.db("after_school_lessons");

    // Make database available to routes
    app.locals.db = db;

    // Lessons API routes
    app.use("/api/lessons", lessonsRoutes);
    app.use("/api/bookings", bookingsRoutes);

    // Homepage route
    app.get("/", (req, res) => {
      res.send("After-School Lessons API is running!");
    });

    // Database health check
    app.get("/api/health", async (req, res) => {
      try {
        await db.command({ ping: 1 });

        res.json({
          message: "Backend and MongoDB are connected!",
          status: "Success"
        });
      } catch (error) {
        res.status(500).json({
          message: "Database connection failed",
          status: "Error"
        });
      }
    });

    // Start server
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });

  } catch (error) {
    console.error("MongoDB connection error:", error);
    process.exit(1);
  }
}

startServer();
```