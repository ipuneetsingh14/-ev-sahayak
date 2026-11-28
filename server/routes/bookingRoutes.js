const express = require("express");

const {
  createBooking,
  getBookings,
  cancelBooking,
  getAllBookings,
} = require("../controllers/bookingController");

const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

const router = express.Router();

router.post("/", protect, createBooking);

router.get("/", protect, getBookings);

// Admin: get all bookings
router.get("/admin", protect, adminOnly, getAllBookings);

router.delete("/:id", protect, cancelBooking);

module.exports = router;