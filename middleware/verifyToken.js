const jwt = require("jsonwebtoken");
const { errorHandler } = require("../utils/errorHandler");

const verifyToken = (req, res, next) => {
  const cookieToken = req.cookies && req.cookies.token;
  const authHeader = req.headers.authorization;
  const headerToken =
    authHeader && authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : null;

  const token = cookieToken || headerToken;

  if (!token) return next(errorHandler(401, "Unauthorized — token missing"));

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) return next(errorHandler(401, "Unauthorized — invalid or expired token"));
    req.user = decoded;
    next();
  });
};

module.exports = verifyToken;
