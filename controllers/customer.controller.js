const CustomerKhata = require("../models/customer.model");
const { errorHandler } = require("../utils/errorHandler");

const createCustomer = async (req, res, next) => {
  try {
    const { customerName, phone, address } = req.body;

    if (!customerName) return next(errorHandler(400, "Customer name is required"));

    const customer = await CustomerKhata.create({
      customerName,
      phone,
      address,
      shopkeeperRef: req.user.id,
    });

    res.status(201).json(customer);
  } catch (err) {
    next(err);
  }
};

const getCustomers = async (req, res, next) => {
  try {
    const customers = await CustomerKhata.find({ shopkeeperRef: req.user.id }).sort({
      createdAt: -1,
    });
    res.status(200).json(customers);
  } catch (err) {
    next(err);
  }
};

const addCredit = async (req, res, next) => {
  try {
    const { amount } = req.body;
    const amt = Number(amount);

    if (!Number.isFinite(amt) || amt <= 0) {
      return next(errorHandler(400, "Invalid amount"));
    }

    const customer = await CustomerKhata.findById(req.params.id);
    if (!customer) return next(errorHandler(404, "Customer not found"));

    if (customer.shopkeeperRef.toString() !== req.user.id) {
      return next(errorHandler(403, "Forbidden — record belongs to another user"));
    }

    customer.totalDue += amt;
    customer.lastTransactionDate = new Date();
    await customer.save();

    res.status(200).json({
      message: "Khata updated successfully",
      totalDue: customer.totalDue,
    });
  } catch (err) {
    next(err);
  }
};

const receivePayment = async (req, res, next) => {
  try {
    const { amount } = req.body;
    const amt = Number(amount);

    if (!Number.isFinite(amt) || amt <= 0) {
      return next(errorHandler(400, "Invalid payment amount"));
    }

    const customer = await CustomerKhata.findById(req.params.id);
    if (!customer) return next(errorHandler(404, "Customer not found"));

    if (customer.shopkeeperRef.toString() !== req.user.id) {
      return next(errorHandler(403, "Forbidden — record belongs to another user"));
    }

    customer.totalDue = Math.max(0, customer.totalDue - amt);
    customer.lastTransactionDate = new Date();
    await customer.save();

    res.status(200).json({
      message: "Payment recorded successfully",
      totalDue: customer.totalDue,
    });
  } catch (err) {
    next(err);
  }
};

const deleteCustomer = async (req, res, next) => {
  try {
    const customer = await CustomerKhata.findById(req.params.id);
    if (!customer) return next(errorHandler(404, "Customer not found"));

    if (customer.shopkeeperRef.toString() !== req.user.id) {
      return next(errorHandler(403, "Forbidden — record belongs to another user"));
    }

    await CustomerKhata.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Customer record deleted successfully" });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createCustomer,
  getCustomers,
  addCredit,
  receivePayment,
  deleteCustomer,
};
