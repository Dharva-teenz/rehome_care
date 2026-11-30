"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const app_js_1 = require("./app.js");
const env_js_1 = require("./config/env.js");
const db_js_1 = require("./config/db.js");
const startServer = async () => {
    const connected = await (0, db_js_1.connectDB)();
    if (env_js_1.config.nodeEnv === 'production' && !connected) {
        throw new Error('Database connection failed in production');
    }
    const app = (0, app_js_1.createApp)();
    const server = app.listen(env_js_1.config.PORT, '0.0.0.0', () => {
        console.log(`[Server] ReHome Care API listening on 0.0.0.0:${env_js_1.config.PORT}`);
        console.log('[Server] Health endpoints: /health and /health/ready');
    });
    const shutdown = (signal) => {
        console.log(`[Server] ${signal} received; shutting down`);
        const forceExit = setTimeout(() => {
            console.error('[Server] Shutdown timeout; forcing exit');
            process.exit(1);
        }, 10000);
        server.close(async () => {
            clearTimeout(forceExit);
            try {
                await mongoose_1.default.disconnect();
                console.log('[Server] Shutdown complete');
                process.exit(0);
            }
            catch {
                console.error('[Server] Error while closing database connection');
                process.exit(1);
            }
        });
    };
    process.once('SIGTERM', () => shutdown('SIGTERM'));
    process.once('SIGINT', () => shutdown('SIGINT'));
};
startServer().catch((error) => {
    console.error('[Server] Fatal startup error:', error instanceof Error ? error.message : 'Unknown error');
    process.exit(1);
});
