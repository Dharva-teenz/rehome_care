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
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const env_js_1 = require("./config/env.js");
const db_js_1 = require("./config/db.js");
const auth_routes_js_1 = __importDefault(require("./routes/auth.routes.js"));
const pet_routes_js_1 = __importDefault(require("./routes/pet.routes.js"));
const admin_routes_js_1 = __importDefault(require("./routes/admin.routes.js"));
const report_controller_js_1 = require("./controllers/report.controller.js");
const auth_middleware_js_1 = require("./middleware/auth.middleware.js");
const createApp = () => {
    const app = (0, express_1.default)();
    app.set('trust proxy', 1);
    app.use((0, helmet_1.default)());
    app.use((0, cors_1.default)({
        origin: env_js_1.config.corsOrigins,
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
    }));
    app.use(express_1.default.json({ limit: '10mb' }));
    app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
    if (env_js_1.config.nodeEnv === 'development') {
        app.use((0, morgan_1.default)('dev'));
    }
    const rateLimitDefaults = {
        standardHeaders: true,
        legacyHeaders: false,
    };
    app.use((0, express_rate_limit_1.default)({
        ...rateLimitDefaults,
        windowMs: 15 * 60 * 1000,
        max: 1000,
        skip: (req) => req.path === '/health' || req.path === '/health/ready',
    }));
    app.get('/health', (_req, res) => {
        res.status(200).json({
            status: 'ok',
            service: 'ReHome Care API',
            timestamp: new Date().toISOString(),
            uptime: process.uptime(),
            version: '1.0.0',
            database: (0, db_js_1.getDbState)(),
            databaseReady: (0, db_js_1.isDbReady)(),
        });
    });
    app.get('/health/ready', (_req, res) => {
        const database = (0, db_js_1.getDbState)();
        const databaseReady = (0, db_js_1.isDbReady)();
        res.status(databaseReady ? 200 : 503).json({
            status: databaseReady ? 'ready' : 'not_ready',
            service: 'ReHome Care API',
            timestamp: new Date().toISOString(),
            database,
            databaseReady,
        });
    });
    app.get('/api', (_req, res) => {
        res.status(200).json({
            name: 'ReHome Care API',
            tagline: 'Find a Home. Give a Home.',
            endpoints: {
                health: '/health',
                ready: '/health/ready',
                auth: '/api/auth',
                pets: '/api/pets',
                reports: '/api/reports',
                admin: '/api/admin',
            },
        });
    });
    app.post('/api/reports', auth_middleware_js_1.authenticate, report_controller_js_1.createReport);
    app.use('/api/auth', (0, express_rate_limit_1.default)({
        ...rateLimitDefaults,
        windowMs: 15 * 60 * 1000,
        max: 50,
    }), auth_routes_js_1.default);
    app.use('/api/pets', pet_routes_js_1.default);
    app.use('/api/admin', admin_routes_js_1.default);
    app.use((_req, res) => {
        res.status(404).json({
            success: false,
            message: 'Resource not found',
        });
    });
    app.use((err, _req, res, _next) => {
        if (env_js_1.config.nodeEnv === 'production') {
            console.error('[API Error] request failed');
        }
        else {
            console.error('[API Error]', err);
        }
        res.status(500).json({
            success: false,
            message: env_js_1.config.nodeEnv === 'production' ? 'Internal server error' : err.message,
        });
    });
    return app;
};
exports.createApp = createApp;
