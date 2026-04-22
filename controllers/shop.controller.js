const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const Shopkeeper = require("../models/shopkeeper.model");
const Product = require("../models/product.model");
const Supplier = require("../models/supplier.model");
const CustomerKhata = require("../models/customer.model");
const Sale = require("../models/sale.model");
const { errorHandler } = require("../utils/errorHandler");

const getProfile = async (req, res, next) => {
  try {
    const user = await Shopkeeper.findById(req.user.id);
    if (!user) return next(errorHandler(404, "User not found"));
    res.status(200).json(user);
  } catch (err) {
    next(err);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    if (req.params.id !== req.user.id) {
      return next(errorHandler(403, "Forbidden — you can only update your own profile"));
    }

    const { fullName, shopName, email, phone, password, shopAddress } = req.body;
    const update = {};
    if (fullName) update.fullName = fullName;
    if (shopName) update.shopName = shopName;
    if (email) update.email = email;
    if (phone) update.phone = phone;
    if (shopAddress !== undefined) update.shopAddress = shopAddress;
    if (password) update.password = await bcrypt.hash(password, 10);

    const updated = await Shopkeeper.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    });

    if (!updated) return next(errorHandler(404, "User not found"));

    res.status(200).json({ message: "Profile updated successfully" });
  } catch (err) {
    next(err);
  }
};

const getDashboard = async (req, res, next) => {
  try {
    const shopkeeperId = new mongoose.Types.ObjectId(req.user.id);

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [
      totalProducts,
      lowStockProducts,
      totalSuppliers,
      totalCustomersOnKhata,
      todaySalesAgg,
      pendingKhataAgg,
    ] = await Promise.all([
      Product.countDocuments({ shopkeeperRef: shopkeeperId }),
      Product.countDocuments({ shopkeeperRef: shopkeeperId, stockQuantity: { $lt: 5 } }),
      Supplier.countDocuments({ shopkeeperRef: shopkeeperId }),
      CustomerKhata.countDocuments({ shopkeeperRef: shopkeeperId, totalDue: { $gt: 0 } }),
      Sale.aggregate([
        { $match: { shopkeeperRef: shopkeeperId, saleDate: { $gte: startOfToday } } },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } },
      ]),
      CustomerKhata.aggregate([
        { $match: { shopkeeperRef: shopkeeperId } },
        { $group: { _id: null, total: { $sum: "$totalDue" } } },
      ]),
    ]);

    res.status(200).json({
      totalProducts,
      lowStockProducts,
      totalSuppliers,
      totalCustomersOnKhata,
      todaySales: todaySalesAgg[0]?.total || 0,
      totalPendingKhata: pendingKhataAgg[0]?.total || 0,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getProfile, updateProfile, getDashboard };
