const Supplier = require("../models/supplier.model");
const { errorHandler } = require("../utils/errorHandler");

const createSupplier = async (req, res, next) => {
  try {
    const { name, phone, companyName, address, notes } = req.body;

    if (!name || !phone) return next(errorHandler(400, "Name and phone are required"));

    const supplier = await Supplier.create({
      name,
      phone,
      companyName,
      address,
      notes,
      shopkeeperRef: req.user.id,
    });

    res.status(201).json(supplier);
  } catch (err) {
    next(err);
  }
};

const getSuppliers = async (req, res, next) => {
  try {
    const suppliers = await Supplier.find({ shopkeeperRef: req.user.id }).sort({
      createdAt: -1,
    });
    res.status(200).json(suppliers);
  } catch (err) {
    next(err);
  }
};

const updateSupplier = async (req, res, next) => {
  try {
    const supplier = await Supplier.findById(req.params.id);
    if (!supplier) return next(errorHandler(404, "Supplier not found"));

    if (supplier.shopkeeperRef.toString() !== req.user.id) {
      return next(errorHandler(403, "Forbidden — supplier belongs to another user"));
    }

    const allowed = ["name", "phone", "companyName", "address", "notes"];
    const update = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) update[key] = req.body[key];
    }

    await Supplier.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({ message: "Supplier updated successfully" });
  } catch (err) {
    next(err);
  }
};

const deleteSupplier = async (req, res, next) => {
  try {
    const supplier = await Supplier.findById(req.params.id);
    if (!supplier) return next(errorHandler(404, "Supplier not found"));

    if (supplier.shopkeeperRef.toString() !== req.user.id) {
      return next(errorHandler(403, "Forbidden — supplier belongs to another user"));
    }

    await Supplier.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Supplier deleted successfully" });
  } catch (err) {
    next(err);
  }
};

module.exports = { createSupplier, getSuppliers, updateSupplier, deleteSupplier };
