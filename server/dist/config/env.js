"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const allowedNodeEnvs = ['development', 'test', 'production'];
const requireEnv = (name) => {
    const value = process.env[name];
    if (!value || value.trim().length === 0) {
        throw new Error(`${name} is required`);
    }
    return value.trim();
};
const isPlaceholderValue = (value) => {
    const normalized = value.toLowerCase().trim();
    const placeholderTerms = [
        'changeme',
        'change_me',
        'change-me',
        'change in production',
        'change_in_production',
        'change-in-production',
        'example',
        'placeholder',
        'replace_with',
        'replace-with',
        'replace with',
        'your_',
        'your-',
        'super_secret',
        'dev_secret',
        'development_only',
    ];
    return (placeholderTerms.some((term) => normalized.includes(term)) ||
        /^(dev|development|test|sample|dummy)[_-]/.test(normalized));
};
const rawPort = process.env.PORT ?? '5000';
const port = Number(rawPort);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535');
}
const nodeEnv = (process.env.NODE_ENV ?? 'development').trim();
if (!allowedNodeEnvs.includes(nodeEnv)) {
    throw new Error('NODE_ENV must be development, test, or production');
}
const mongodbUri = requireEnv('MONGODB_URI');
if (!/^mongodb(\+srv)?:\/\//i.test(mongodbUri)) {
    throw new Error('MONGODB_URI must be a MongoDB connection string');
}
if (nodeEnv === 'production' && (isPlaceholderValue(mongodbUri) || /<[^>]+>/.test(mongodbUri))) {
    throw new Error('MONGODB_URI must not contain placeholders in production');
}
const jwtSecret = requireEnv('JWT_SECRET');
const jwtRefreshSecret = requireEnv('JWT_REFRESH_SECRET');
if (nodeEnv === 'production') {
    if (isPlaceholderValue(jwtSecret)) {
        throw new Error('JWT_SECRET must not be a placeholder in production');
    }
    if (isPlaceholderValue(jwtRefreshSecret)) {
        throw new Error('JWT_REFRESH_SECRET must not be a placeholder in production');
    }
}
const cloudinary = {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME?.trim() ?? '',
    apiKey: process.env.CLOUDINARY_API_KEY?.trim() ?? '',
    apiSecret: process.env.CLOUDINARY_API_SECRET?.trim() ?? '',
};
if (nodeEnv === 'production') {
    if (!cloudinary.cloudName || !cloudinary.apiKey || !cloudinary.apiSecret) {
        throw new Error('CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET are required in production');
    }
    if (isPlaceholderValue(cloudinary.cloudName) ||
        isPlaceholderValue(cloudinary.apiKey) ||
        isPlaceholderValue(cloudinary.apiSecret)) {
        throw new Error('Cloudinary configuration must not contain placeholders in production');
    }
}
const rawCorsOrigins = process.env.FRONTEND_URL;
if (nodeEnv === 'production' && (!rawCorsOrigins || rawCorsOrigins.trim().length === 0)) {
    throw new Error('FRONTEND_URL is required in production');
}
const corsOrigins = (rawCorsOrigins ?? 'http://localhost:8081')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
if (corsOrigins.length === 0) {
    throw new Error('FRONTEND_URL must include at least one origin');
}
if (nodeEnv === 'production' && corsOrigins.includes('*')) {
    throw new Error('FRONTEND_URL must not use wildcard origins in production');
}
exports.config = {
    PORT: port,
    port,
    nodeEnv,
    mongodbUri,
    jwtSecret,
    jwtRefreshSecret,
    jwtExpiresIn: (process.env.JWT_EXPIRES_IN ?? '1h').trim() || '1h',
    jwtRefreshExpiresIn: (process.env.JWT_REFRESH_EXPIRES_IN ?? '7d').trim() || '7d',
    cloudinary,
    corsOrigin: corsOrigins[0] ?? '*',
    corsOrigins,
};
