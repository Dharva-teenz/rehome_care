"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectDB = exports.isDbReady = exports.getDbState = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const env_js_1 = require("./env.js");
const getDbState = () => {
    switch (mongoose_1.default.connection.readyState) {
        case 0:
            return 'disconnected';
        case 1:
            return 'connected';
        case 2:
            return 'connecting';
        case 3:
            return 'disconnecting';
        default:
            return 'unknown';
    }
};
exports.getDbState = getDbState;
const isDbReady = () => (0, exports.getDbState)() === 'connected';
exports.isDbReady = isDbReady;
const connectDB = async () => {
    try {
        const conn = await mongoose_1.default.connect(env_js_1.config.mongodbUri, {
            serverSelectionTimeoutMS: 10000,
        });
        console.log(`[MongoDB] Connected to ${conn.connection.host}`);
        return true;
    }
    catch (error) {
        const errorName = error instanceof Error ? error.name : 'UnknownError';
        console.error(`[MongoDB] Connection failed (${errorName}). Verify MONGODB_URI and database availability.`);
        return false;
    }
};
exports.connectDB = connectDB;
