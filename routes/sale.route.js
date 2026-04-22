const express = require("express");
const verifyToken = require("../middleware/verifyToken");
const {
  createSale,
  getSales,
  getSaleReport,
  getSale,
} = require("../controllers/sale.controller");

const router = express.Router();

router.post("/create", verifyToken, createSale);
router.get("/report", verifyToken, getSaleReport);
router.get("/", verifyToken, getSales);
router.get("/:id", verifyToken, getSale);

module.exports = router;
