"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApp = void 0;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const env_js_1 = require("./config/env.js");
const auth_routes_js_1 = __importDefault(require("./routes/auth.routes.js"));
const pet_routes_js_1 = __importDefault(require("./routes/pet.routes.js"));
const admin_routes_js_1 = __importDefault(require("./routes/admin.routes.js"));
const report_controller_js_1 = require("./controllers/report.controller.js");
const auth_middleware_js_1 = require("./middleware/auth.middleware.js");
const createApp = () => {
    const app = (0, express_1.default)();
    app.use((0, helmet_1.default)());
    app.use((0, cors_1.default)({ origin: env_js_1.config.corsOrigin, credentials: true }));
    app.use(express_1.default.json({ limit: '10mb' }));
    app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
    if (env_js_1.config.nodeEnv !== 'test') {
        app.use((0, morgan_1.default)('dev'));
    }
    // Health and System Check
    app.get('/health', (_req, res) => {
        res.status(200).json({
            status: 'ok',
            service: 'ReHome Care API',
            timestamp: new Date().toISOString(),
            uptime: process.uptime(),
            version: '1.0.0',
        });
    });
    // Base API index
    app.get('/api', (_req, res) => {
        res.status(200).json({
            name: 'ReHome Care API',
            tagline: 'Find a Home. Give a Home.',
            endpoints: {
                health: '/health',
                auth: '/api/auth',
                pets: '/api/pets',
                reports: '/api/reports',
                admin: '/api/admin',
            },
        });
    });
    // User Reporting Endpoint
    app.post('/api/reports', auth_middleware_js_1.authenticate, report_controller_js_1.createReport);
    // Mount API modules
    app.use('/api/auth', auth_routes_js_1.default);
    app.use('/api/pets', pet_routes_js_1.default);
    app.use('/api/admin', admin_routes_js_1.default);
    // Global 404 handler
    app.use((_req, res) => {
        res.status(404).json({
            success: false,
            message: 'Resource not found',
        });
    });
    // Global error handler
    app.use((err, _req, res, _next) => {
        console.error('[API Error]', err);
        res.status(500).json({
            success: false,
            message: env_js_1.config.nodeEnv === 'production' ? 'Internal server error' : err.message,
        });
    });
    return app;
};
exports.createApp = createApp;
