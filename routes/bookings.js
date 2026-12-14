
const express = require("express");
const router = express.Router();

// Save a booking and update available lesson spaces
router.post("/", async (req, res) => {
  const db = req.app.locals.db;
  const session = db.client.startSession();

  try {
    const { customerName, customerPhone, items } = req.body;

    // Validate booking information
    if (
      !customerName ||
      !customerPhone ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return res.status(400).json({
        message: "Please provide valid booking details."
      });
    }

    let booking;

    await session.withTransaction(async () => {
      const lessonsCollection = db.collection("lessons");
      const bookingsCollection = db.collection("bookings");

      const confirmedItems = [];
      let total = 0;

      for (const item of items) {
        if (
          !item.subject ||
          !item.location ||
          !Number.isInteger(item.quantity) ||
          item.quantity <= 0
        ) {
          throw new Error("INVALID_ITEM");
        }

        // Find the lesson in MongoDB
        const lesson = await lessonsCollection.findOne(
          {
            subject: item.subject,
            location: item.location
          },
          { session }
        );

        if (!lesson) {
          throw new Error("LESSON_NOT_FOUND");
        }

        // Reduce spaces only if enough are available
        const updateResult = await lessonsCollection.updateOne(
          {
            _id: lesson._id,
            spaces: { $gte: item.quantity }
          },
          {
            $inc: { spaces: -item.quantity }
          },
          { session }
        );

        if (updateResult.modifiedCount !== 1) {
          throw new Error("NOT_ENOUGH_SPACES");
        }

        // Use the price stored in MongoDB
        const price = Number(lesson.price);

        confirmedItems.push({
          subject: lesson.subject,
          location: lesson.location,
          price,
          quantity: item.quantity
        });

        total += price * item.quantity;
      }

      // Prepare booking using database prices
      booking = {
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        items: confirmedItems,
        total,
        bookingDate: new Date()
      };

      // Save booking in MongoDB
      await bookingsCollection.insertOne(booking, { session });
    });

    res.status(201).json({
      message: "Booking saved and lesson spaces updated successfully!",
      bookingId: booking._id,
      total: booking.total
    });

  } catch (error) {
    console.error("Booking error:", error);

    if (error.message === "INVALID_ITEM") {
      return res.status(400).json({
        message: "Invalid lesson information."
      });
    }

    if (error.message === "LESSON_NOT_FOUND") {
      return res.status(404).json({
        message: "One of the selected lessons could not be found."
      });
    }

    if (error.message === "NOT_ENOUGH_SPACES") {
      return res.status(409).json({
        message: "Sorry, there are not enough spaces available."
      });
    }

    res.status(500).json({
      message: "Unable to save booking and update lesson spaces."
    });

  } finally {
    await session.endSession();
  }
});

module.exports = router;
