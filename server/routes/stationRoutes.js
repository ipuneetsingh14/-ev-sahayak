const express = require("express");

const {
  createStation,
  getStations,
} = require("../controllers/stationController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

// Create a charging station
router.post("/", protect, createStation);

// Get all charging stations
router.get("/", getStations);

module.exports = router;