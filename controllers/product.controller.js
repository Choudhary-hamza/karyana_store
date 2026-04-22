const Product = require("../models/product.model");
const Supplier = require("../models/supplier.model");
const { errorHandler } = require("../utils/errorHandler");

const createProduct = async (req, res, next) => {
  try {
    const {
      name,
      category,
      brand,
      purchasePrice,
      salePrice,
      stockQuantity,
      unit,
      barcode,
      expiryDate,
      supplierRef,
    } = req.body;

    if (
      !name ||
      !category ||
      purchasePrice === undefined ||
      salePrice === undefined ||
      stockQuantity === undefined ||
      !unit
    ) {
      return next(errorHandler(400, "Missing required fields"));
    }

    if (supplierRef) {
      const supplier = await Supplier.findOne({
        _id: supplierRef,
        shopkeeperRef: req.user.id,
      });
      if (!supplier) return next(errorHandler(400, "Invalid supplier reference"));
    }

    if (barcode) {
      const dup = await Product.findOne({
        barcode,
        shopkeeperRef: req.user.id,
      });
      if (dup) return next(errorHandler(409, "Duplicate barcode"));
    }

    const product = await Product.create({
      name,
      category,
      brand,
      purchasePrice,
      salePrice,
      stockQuantity,
      unit,
      barcode,
      expiryDate,
      supplierRef: supplierRef || null,
      shopkeeperRef: req.user.id,
    });

    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return next(errorHandler(404, "Product not found"));

    if (product.shopkeeperRef.toString() !== req.user.id) {
      return next(errorHandler(403, "Forbidden — product belongs to another user"));
    }

    const allowed = [
      "name",
      "category",
      "brand",
      "purchasePrice",
      "salePrice",
      "stockQuantity",
      "unit",
      "barcode",
      "expiryDate",
      "supplierRef",
    ];
    const update = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) update[key] = req.body[key];
    }

    await Product.findByIdAndUpdate(req.params.id, update, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({ message: "Product updated successfully" });
  } catch (err) {
    next(err);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return next(errorHandler(404, "Product not found"));

    if (product.shopkeeperRef.toString() !== req.user.id) {
      return next(errorHandler(403, "Forbidden — product belongs to another user"));
    }

    await Product.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Product deleted successfully" });
  } catch (err) {
    next(err);
  }
};

const getProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate("supplierRef");
    if (!product) return next(errorHandler(404, "Product not found"));

    if (product.shopkeeperRef.toString() !== req.user.id) {
      return next(errorHandler(403, "Forbidden — product belongs to another user"));
    }

    res.status(200).json(product);
  } catch (err) {
    next(err);
  }
};

const getProducts = async (req, res, next) => {
  try {
    const {
      searchTerm,
      category,
      lowStock,
      sort = "createdAt",
      order = "desc",
      limit = 20,
      startIndex = 0,
    } = req.query;

    const filter = { shopkeeperRef: req.user.id };

    if (searchTerm) {
      filter.$or = [
        { name: { $regex: searchTerm, $options: "i" } },
        { brand: { $regex: searchTerm, $options: "i" } },
        { barcode: { $regex: searchTerm, $options: "i" } },
      ];
    }

    if (category) filter.category = category;

    if (lowStock === "true") filter.stockQuantity = { $lt: 5 };

    const parsedLimit = Math.min(parseInt(limit, 10) || 20, 100);
    const parsedSkip = parseInt(startIndex, 10) || 0;
    const sortOrder = order === "asc" ? 1 : -1;

    const products = await Product.find(filter)
      .sort({ [sort]: sortOrder })
      .skip(parsedSkip)
      .limit(parsedLimit);

    res.status(200).json(products);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createProduct,
  updateProduct,
  deleteProduct,
  getProduct,
  getProducts,
};
