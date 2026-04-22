const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Shopkeeper = require("../models/shopkeeper.model");
const { errorHandler } = require("../utils/errorHandler");

const signup = async (req, res, next) => {
  try {
    const { fullName, shopName, email, phone, password, shopAddress } = req.body;

    if (!fullName || !shopName || !email || !phone || !password) {
      return next(errorHandler(400, "Missing required fields"));
    }

    const existing = await Shopkeeper.findOne({ email });
    if (existing) return next(errorHandler(409, "Email already exists"));

    const hashedPassword = await bcrypt.hash(password, 10);

    await Shopkeeper.create({
      fullName,
      shopName,
      email,
      phone,
      password: hashedPassword,
      shopAddress,
    });

    res.status(201).json({ message: "Shopkeeper registered successfully" });
  } catch (err) {
    next(err);
  }
};

const signin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) return next(errorHandler(400, "Missing required fields"));

    const user = await Shopkeeper.findOne({ email }).select("+password");
    if (!user) return next(errorHandler(404, "User not found"));

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return next(errorHandler(401, "Wrong credentials"));

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    const { password: _pw, ...rest } = user._doc;

    res
      .cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      })
      .status(200)
      .json(rest);
  } catch (err) {
    next(err);
  }
};

const signout = (req, res, next) => {
  try {
    res.clearCookie("token").status(200).json({ message: "User logged out successfully" });
  } catch (err) {
    next(err);
  }
};

module.exports = { signup, signin, signout };
