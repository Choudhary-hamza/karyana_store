const express = require("express");
const verifyToken = require("../middleware/verifyToken");
const {
  createCustomer,
  getCustomers,
  addCredit,
  receivePayment,
  deleteCustomer,
} = require("../controllers/customer.controller");

const router = express.Router();

router.post("/create", verifyToken, createCustomer);
router.get("/", verifyToken, getCustomers);
router.patch("/add-credit/:id", verifyToken, addCredit);
router.patch("/receive-payment/:id", verifyToken, receivePayment);
router.delete("/delete/:id", verifyToken, deleteCustomer);

module.exports = router;
