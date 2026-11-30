"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireAdmin = exports.authenticate = void 0;
const jwt_js_1 = require("../utils/jwt.js");
const authenticate = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({
            success: false,
            message: 'Authentication token required',
        });
        return;
    }
    const token = authHeader.split(' ')[1];
    const payload = (0, jwt_js_1.verifyAccessToken)(token);
    if (!payload) {
        res.status(401).json({
            success: false,
            message: 'Invalid or expired token',
        });
        return;
    }
    req.user = payload;
    next();
};
exports.authenticate = authenticate;
const requireAdmin = (req, res, next) => {
    if (!req.user || !Array.isArray(req.user.roles) || !req.user.roles.includes('admin')) {
        res.status(403).json({
            success: false,
            message: 'Admin permission required',
        });
        return;
    }
    next();
};
exports.requireAdmin = requireAdmin;
