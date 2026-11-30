"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const app_js_1 = require("./app.js");
const env_js_1 = require("./config/env.js");
const db_js_1 = require("./config/db.js");
const startServer = async () => {
    await (0, db_js_1.connectDB)();
    const app = (0, app_js_1.createApp)();
    app.listen(env_js_1.config.port, () => {
        console.log(`===============================================`);
        console.log(`🐾 ReHome Care Backend Server running on port ${env_js_1.config.port}`);
        console.log(`   Health: http://localhost:${env_js_1.config.port}/health`);
        console.log(`   API:    http://localhost:${env_js_1.config.port}/api`);
        console.log(`===============================================`);
    });
};
startServer().catch((err) => {
    console.error('Fatal server startup error:', err);
    process.exit(1);
});
