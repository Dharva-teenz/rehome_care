"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUploadSignature = void 0;
const crypto_1 = __importDefault(require("crypto"));
const env_js_1 = require("../config/env.js");
const getUploadSignature = async (req, res) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Authentication required' });
            return;
        }
        const { cloudName, apiKey, apiSecret } = env_js_1.config.cloudinary;
        if (!cloudName || !apiKey || !apiSecret) {
            res.status(500).json({ success: false, message: 'Media upload service is not configured' });
            return;
        }
        const timestamp = Math.round(Date.now() / 1000);
        const folder = 'rehome_care_pets';
        const userSegment = req.user.userId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64) || 'user';
        const publicId = `${userSegment}/${crypto_1.default.randomUUID()}`;
        const paramsToSign = {
            folder,
            public_id: publicId,
            timestamp: String(timestamp),
        };
        const signatureBase = Object.entries(paramsToSign)
            .sort(([left], [right]) => left.localeCompare(right))
            .map(([key, value]) => `${key}=${value}`)
            .join('&');
        const signature = crypto_1.default
            .createHash('sha1')
            .update(`${signatureBase}${apiSecret}`)
            .digest('hex');
        res.status(200).json({
            success: true,
            data: {
                timestamp,
                signature,
                folder,
                publicId,
                apiKey,
                cloudName,
            },
        });
    }
    catch (error) {
        const errorName = error instanceof Error ? error.name : 'UnknownError';
        console.error(`[Upload Signature Error] ${errorName}`);
        res.status(500).json({
            success: false,
            message: 'Failed to generate media upload credentials',
        });
    }
};
exports.getUploadSignature = getUploadSignature;
