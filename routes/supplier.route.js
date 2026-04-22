const express = require("express");
const verifyToken = require("../middleware/verifyToken");
const {
  createSupplier,
  getSuppliers,
  updateSupplier,
  deleteSupplier,
} = require("../controllers/supplier.controller");

const router = express.Router();

router.post("/create", verifyToken, createSupplier);
router.get("/", verifyToken, getSuppliers);
router.put("/update/:id", verifyToken, updateSupplier);
router.delete("/delete/:id", verifyToken, deleteSupplier);

module.exports = router;
