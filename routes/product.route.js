const express = require("express");
const verifyToken = require("../middleware/verifyToken");
const {
  createProduct,
  updateProduct,
  deleteProduct,
  getProduct,
  getProducts,
} = require("../controllers/product.controller");

const router = express.Router();

router.post("/create", verifyToken, createProduct);
router.put("/update/:id", verifyToken, updateProduct);
router.delete("/delete/:id", verifyToken, deleteProduct);
router.get("/", verifyToken, getProducts);
router.get("/:id", verifyToken, getProduct);

module.exports = router;
