const Booking = require("../models/Booking");
const Station = require("../models/ChargingStation");

// Create a new booking
const createBooking = async (req, res) => {
  try {
    const {
      name,
      vehicleNumber,
      date,
      time,
      stationId,
    } = req.body;

    if (!name || !vehicleNumber || !date || !time || !stationId) {
      return res.status(400).json({
        message: "All booking fields are required",
      });
    }

    const station = await Station.findById(stationId);

    if (!station) {
      return res.status(404).json({
        message: "Charging station not found",
      });
    }

    if (!station.isAvailable) {
      return res.status(400).json({
        message: "This charging station is currently unavailable.",
      });
    }

    const totalPorts = Number(station.totalPorts);

    if (!totalPorts || totalPorts <= 0) {
      return res.status(400).json({
        message: "This charging station has no charging ports.",
      });
    }

    // Find active bookings for this exact station/date/time
    const activeBookings = await Booking.find({
      station: station._id,
      date,
      time,
      status: {
        $in: ["Pending", "Confirmed"],
      },
    }).select("portNumber");

    // Track occupied ports
    const usedPorts = new Set();

    for (const booking of activeBookings) {
      const port = Number(booking.portNumber);

      if (
        Number.isInteger(port) &&
        port >= 1 &&
        port <= totalPorts
      ) {
        usedPorts.add(port);
      }
    }

    // Find first available port
    let assignedPort = null;

    for (let port = 1; port <= totalPorts; port++) {
      if (!usedPorts.has(port)) {
        assignedPort = port;
        break;
      }
    }

    // Station is full
    if (assignedPort === null) {
      return res.status(409).json({
        message: `All ${totalPorts} charging ports are already booked for this date and time.`,
        totalPorts,
        bookedPorts: usedPorts.size,
        availablePorts: 0,
      });
    }

    console.log("================================");
    console.log("BOOKING PORT ASSIGNED:", assignedPort);
    console.log("TOTAL PORTS:", totalPorts);
    console.log("USED PORTS:", [...usedPorts]);
    console.log("================================");

    // Create booking
    const booking = await Booking.create({
      user: req.user.id,
      portNumber: assignedPort,
      name: name.trim(),
      vehicleNumber: vehicleNumber.trim().toUpperCase(),
      date,
      time,
      station: station._id,
      stationName: station.name,
      status: "Pending",
    });

    const bookedPorts = usedPorts.size + 1;
    const availablePorts = totalPorts - bookedPorts;

    res.status(201).json({
      message: "Booking request submitted successfully",
      booking,
      availability: {
        totalPorts,
        bookedPorts,
        availablePorts,
      },
    });
  } catch (error) {
    console.error("Create booking error:", error);

    res.status(500).json({
      message: "Failed to create booking",
      error: error.message,
    });
  }
};


// Get bookings of logged-in user
const getBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      user: req.user.id,
    }).sort({ createdAt: -1 });

    res.status(200).json(bookings);
  } catch (error) {
    console.error("Get bookings error:", error);

    res.status(500).json({
      message: "Failed to fetch bookings",
      error: error.message,
    });
  }
};


// Cancel a booking
const cancelBooking = async (req, res) => {
  try {
    const bookingId = req.params.id;

    // Find only the logged-in user's booking
    const booking = await Booking.findOne({
      _id: bookingId,
      user: req.user.id,
    });

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found",
      });
    }

    // Prevent cancelling an already cancelled booking
    if (booking.status === "Cancelled") {
      return res.status(400).json({
        message: "Booking is already cancelled",
      });
    }

    // Change status to Cancelled.
    // The port automatically becomes available because
    // createBooking only considers Pending and Confirmed bookings.
    booking.status = "Cancelled";

    await booking.save();

    res.status(200).json({
      message: "Booking cancelled successfully",
      booking,
    });
  } catch (error) {
    console.error("Cancel booking error:", error);

    res.status(500).json({
      message: "Failed to cancel booking",
      error: error.message,
    });
  }
};


// Get all bookings for admin
const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .sort({ createdAt: -1 });

    res.status(200).json(bookings);
  } catch (error) {
    console.error("Get all bookings error:", error);

    res.status(500).json({
      message: "Failed to fetch all bookings",
      error: error.message,
    });
  }
};

module.exports = {
  createBooking,
  getBookings,
  cancelBooking,
  getAllBookings,
};