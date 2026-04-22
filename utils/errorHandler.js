class AppError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.success = false;
  }
}

const errorHandler = (statusCode, message) => new AppError(statusCode, message);

module.exports = { AppError, errorHandler };
