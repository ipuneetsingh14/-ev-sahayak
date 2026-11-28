const ChargingStation = require("../models/ChargingStation");

// Add a new charging station
const createStation = async (req, res) => {
  try {
    const {
      name,
      address,
      city,
      latitude,
      longitude,
      totalPorts,
      availablePorts,
      pricePerUnit,
    } = req.body;

    if (
      !name ||
      !address ||
      !city ||
      latitude === undefined ||
      longitude === undefined ||
      totalPorts === undefined ||
      availablePorts === undefined ||
      pricePerUnit === undefined
    ) {
      return res.status(400).json({
        message: "All charging-station fields are required",
      });
    }

    const station = await ChargingStation.create({
      name,
      address,
      city,
      latitude,
      longitude,
      totalPorts,
      availablePorts,
      pricePerUnit,
    });

    res.status(201).json({
      message: "Charging station created successfully",
      station,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create charging station",
      error: error.message,
    });
  }
};

// Get all charging stations
const getStations = async (req, res) => {
  try {
    const stations = await ChargingStation.find().sort({
      createdAt: -1,
    });

    res.status(200).json({
      count: stations.length,
      stations,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch charging stations",
      error: error.message,
    });
  }
};

module.exports = {
  createStation,
  getStations,
};