const mongoose = require("mongoose");

const customerKhataSchema = new mongoose.Schema(
  {
    customerName: {
      type: String,
      required: [true, "Customer name is required"],
      trim: true,
      maxlength: [80, "Customer name is too long"],
    },
    phone: {
      type: String,
      trim: true,
      default: "",
      validate: {
        validator: (v) => !v || /^[0-9+\-\s]{7,15}$/.test(v),
        message: "Invalid phone number",
      },
    },
    address: { type: String, trim: true, default: "" },
    totalDue: {
      type: Number,
      required: true,
      min: [0, "Total due cannot be negative"],
      default: 0,
    },
    lastTransactionDate: { type: Date },
    shopkeeperRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Shopkeeper",
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("CustomerKhata", customerKhataSchema);
