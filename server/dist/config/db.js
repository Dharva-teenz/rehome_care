"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectDB = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const env_js_1 = require("./env.js");
const connectDB = async () => {
    try {
        const conn = await mongoose_1.default.connect(env_js_1.config.mongodbUri, {
            serverSelectionTimeoutMS: 3000,
        });
        console.log(`[MongoDB] Connected: ${conn.connection.host}`);
        return true;
    }
    catch (error) {
        console.warn('[MongoDB] Database connection warning:', error.message);
        console.warn('[MongoDB] Running in offline/standalone mock-fallback mode if DB server is unreachable.');
        return false;
    }
};
exports.connectDB = connectDB;
