const express = require("express");

const {
  registerUser,
  loginUser,
} = require("../controllers/authController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

// Register a new user
router.post("/register", registerUser);

// Login an existing user
router.post("/login", loginUser);

// Protected profile route
router.get("/profile", protect, (req, res) => {
  res.status(200).json({
    message: "You can access this protected route",
    user: req.user,
  });
});

module.exports = router;