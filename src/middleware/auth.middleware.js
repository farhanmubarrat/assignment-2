import jwt from "jsonwebtoken";
import config from "../config";
export const authMiddleware = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer")) {
            return res.status(401).json({
                success: false,
                message: "unauthorized",
            });
        }
        const token = authHeader.split(" ")[1];
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "token missing",
            });
        }
        const decoded = jwt.verify(token, config.jwt_secret);
        req.user = decoded;
        next();
    }
    catch (error) {
        return res.status(401).json({
            success: false,
            message: "invalid",
        });
    }
};
export const authorizeRole = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(401).json({
                success: false,
                message: "nor authorized",
            });
        }
        next();
    };
};
//# sourceMappingURL=auth.middleware.js.map