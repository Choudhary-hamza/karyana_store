const mongoose = require("mongoose");
const Sale = require("../models/sale.model");
const Product = require("../models/product.model");
const CustomerKhata = require("../models/customer.model");
const { errorHandler } = require("../utils/errorHandler");

const createSale = async (req, res, next) => {
  try {
    const { customerRef, items, paymentMethod, isCreditSale } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return next(errorHandler(400, "Sale must include at least one item"));
    }

    if (!paymentMethod || !["cash", "online", "credit"].includes(paymentMethod)) {
      return next(errorHandler(400, "Invalid payment method"));
    }

    if (isCreditSale && !customerRef) {
      return next(errorHandler(400, "Credit sale requires a customerRef"));
    }

    if (customerRef) {
      const customer = await CustomerKhata.findOne({
        _id: customerRef,
        shopkeeperRef: req.user.id,
      });
      if (!customer) return next(errorHandler(404, "Customer not found"));
    }

    const processedItems = [];
    let totalAmount = 0;

    for (const item of items) {
      if (!item.productRef || !item.quantity) {
        return next(errorHandler(400, "Each item must include productRef and quantity"));
      }
      const qty = Number(item.quantity);
      if (!Number.isFinite(qty) || qty <= 0) {
        return next(errorHandler(400, "Invalid item quantity"));
      }

      const product = await Product.findOne({
        _id: item.productRef,
        shopkeeperRef: req.user.id,
      });
      if (!product) return next(errorHandler(404, `Product not found: ${item.productRef}`));

      if (product.stockQuantity < qty) {
        return next(errorHandler(409, `Insufficient stock for ${product.name}`));
      }

      const subtotal = product.salePrice * qty;
      totalAmount += subtotal;

      processedItems.push({
        productRef: product._id,
        productName: product.name,
        quantity: qty,
        unitPrice: product.salePrice,
        subtotal,
      });
    }

    for (const it of processedItems) {
      await Product.findByIdAndUpdate(it.productRef, {
        $inc: { stockQuantity: -it.quantity },
      });
    }

    const sale = await Sale.create({
      customerRef: customerRef || null,
      items: processedItems,
      totalAmount,
      paymentMethod,
      isCreditSale: !!isCreditSale,
      shopkeeperRef: req.user.id,
    });

    if (isCreditSale && customerRef) {
      await CustomerKhata.findByIdAndUpdate(customerRef, {
        $inc: { totalDue: totalAmount },
        $set: { lastTransactionDate: new Date() },
      });
    }

    res.status(201).json(sale);
  } catch (err) {
    next(err);
  }
};

const getSales = async (req, res, next) => {
  try {
    const sales = await Sale.find({ shopkeeperRef: req.user.id })
      .sort({ saleDate: -1 })
      .populate("customerRef", "customerName phone");
    res.status(200).json(sales);
  } catch (err) {
    next(err);
  }
};

const getSaleReport = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    const match = { shopkeeperRef: new mongoose.Types.ObjectId(req.user.id) };

    if (startDate || endDate) {
      match.saleDate = {};
      if (startDate) {
        const s = new Date(startDate);
        if (isNaN(s.getTime())) return next(errorHandler(400, "Invalid startDate"));
        match.saleDate.$gte = s;
      }
      if (endDate) {
        const e = new Date(endDate);
        if (isNaN(e.getTime())) return next(errorHandler(400, "Invalid endDate"));
        e.setHours(23, 59, 59, 999);
        match.saleDate.$lte = e;
      }
    }

    const sales = await Sale.find(match).sort({ saleDate: -1 });

    const totalSales = sales.reduce((sum, s) => sum + s.totalAmount, 0);

    res.status(200).json({
      totalSales,
      numberOfTransactions: sales.length,
      sales,
    });
  } catch (err) {
    next(err);
  }
};

const getSale = async (req, res, next) => {
  try {
    const sale = await Sale.findById(req.params.id).populate(
      "customerRef",
      "customerName phone"
    );
    if (!sale) return next(errorHandler(404, "Sale not found"));

    if (sale.shopkeeperRef.toString() !== req.user.id) {
      return next(errorHandler(403, "Forbidden — sale belongs to another user"));
    }

    res.status(200).json(sale);
  } catch (err) {
    next(err);
  }
};

module.exports = { createSale, getSales, getSaleReport, getSale };
