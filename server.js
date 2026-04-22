require("dotenv").config();

const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const mongoSanitize = require("express-mongo-sanitize");

const connectDB = require("./config/db");
const { globalErrorHandler, notFound } = require("./middleware/errorMiddleware");

const authRoutes = require("./routes/auth.route");
const shopRoutes = require("./routes/shop.route");
const productRoutes = require("./routes/product.route");
const supplierRoutes = require("./routes/supplier.route");
const customerRoutes = require("./routes/customer.route");
const saleRoutes = require("./routes/sale.route");

const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "*",
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(mongoSanitize());

app.get("/", (req, res) => {
  res.json({ message: "Smart Grocery API is running" });
});

app.use("/auth", authRoutes);
app.use("/shop", shopRoutes);
app.use("/products", productRoutes);
app.use("/suppliers", supplierRoutes);
app.use("/customers", customerRoutes);
app.use("/sales", saleRoutes);

app.use(notFound);
app.use(globalErrorHandler);

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
