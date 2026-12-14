const express = require("express");
const { ObjectId } = require("mongodb");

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

// PUT update a lesson
router.put("/:id", async (req, res) => {
  try {
    const db = req.app.locals.db;
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid lesson ID"
      });
    }

    const allowedFields = [
      "subject",
      "location",
      "price",
      "spaces"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "No valid fields provided for update"
      });
    }

    const result = await db.collection("lessons").updateOne(
      { _id: new ObjectId(id) },
      { $set: updates }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({
        message: "Lesson not found"
      });
    }

    const updatedLesson = await db.collection("lessons").findOne({
      _id: new ObjectId(id)
    });

    res.json({
      message: "Lesson updated successfully",
      lesson: updatedLesson
    });

  } catch (error) {
    console.error("Error updating lesson:", error);

    res.status(500).json({
      message: "Failed to update lesson"
    });
  }
});

module.exports = router;