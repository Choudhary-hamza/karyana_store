const mongoose = require("mongoose");

const supplierSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Supplier name is required"],
      trim: true,
      maxlength: [80, "Supplier name is too long"],
    },
    phone: {
      type: String,
      required: [true, "Supplier phone is required"],
      trim: true,
      validate: {
        validator: (v) => /^[0-9+\-\s]{7,15}$/.test(v),
        message: "Invalid phone number",
      },
    },
    companyName: { type: String, trim: true, default: "" },
    address: { type: String, trim: true, default: "" },
    notes: { type: String, trim: true, default: "" },
    shopkeeperRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Shopkeeper",
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Supplier", supplierSchema);
