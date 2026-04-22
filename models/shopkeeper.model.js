const mongoose = require("mongoose");
const validator = require("validator");

const shopkeeperSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      minlength: [2, "Full name must be at least 2 characters"],
      maxlength: [60, "Full name is too long"],
    },
    shopName: {
      type: String,
      required: [true, "Shop name is required"],
      trim: true,
      minlength: [2, "Shop name must be at least 2 characters"],
      maxlength: [80, "Shop name is too long"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      validate: [validator.isEmail, "Invalid email format"],
    },
    phone: {
      type: String,
      required: [true, "Phone is required"],
      trim: true,
      validate: {
        validator: (v) => /^[0-9+\-\s]{7,15}$/.test(v),
        message: "Invalid phone number",
      },
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      select: false,
    },
    shopAddress: {
      type: String,
      trim: true,
      maxlength: [200, "Shop address is too long"],
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Shopkeeper", shopkeeperSchema);
