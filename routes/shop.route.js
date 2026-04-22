const express = require("express");
const verifyToken = require("../middleware/verifyToken");
const {
  getProfile,
  updateProfile,
  getDashboard,
} = require("../controllers/shop.controller");

const router = express.Router();

router.get("/profile", verifyToken, getProfile);
router.put("/update/:id", verifyToken, updateProfile);
router.get("/dashboard", verifyToken, getDashboard);

module.exports = router;
