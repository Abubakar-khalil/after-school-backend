
const express = require("express");
const router = express.Router();

// Save a customer booking
router.post("/", async (req, res) => {
  try {
    const db = req.app.locals.db;

    const { customerName, customerPhone, items, total } = req.body;

    // Validate booking information
    if (
      !customerName ||
      !customerPhone ||
      !Array.isArray(items) ||
      items.length === 0 ||
      typeof total !== "number"
    ) {
      return res.status(400).json({
        message: "Please provide valid booking details."
      });
    }

    // Create booking document
    const booking = {
      customerName,
      customerPhone,
      items,
      total,
      bookingDate: new Date()
    };

    // Save booking to MongoDB
    const result = await db.collection("bookings").insertOne(booking);

    res.status(201).json({
      message: "Booking saved successfully!",
      bookingId: result.insertedId
    });

  } catch (error) {
    console.error("Error saving booking:", error);

    res.status(500).json({
      message: "Failed to save booking."
    });
  }
});

module.exports = router;
