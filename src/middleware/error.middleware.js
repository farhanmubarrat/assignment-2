import AppError from '../errors/AppError';
const errorMiddleware = (err, req, res, next) => {
    let statusCode = 500;
    let message = "internal server error";
    if (err instanceof AppError) {
        statusCode = err.statusCode;
        message = err.message;
    }
    res.status(statusCode).json({
        success: false,
        message,
    });
};
export default errorMiddleware;
//# sourceMappingURL=error.middleware.js.map