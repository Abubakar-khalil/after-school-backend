
const express = require("express");
const router = express.Router();

// GET all lessons
router.get("/", async (req, res) => {
  try {
    const db = req.app.locals.db;

    const lessons = await db.collection("lessons").find().toArray();

    res.json(lessons);

  } catch (error) {
    console.error("Error retrieving lessons:", error);

    res.status(500).json({
      message: "Failed to retrieve lessons"
    });
  }
});

module.exports = router;
