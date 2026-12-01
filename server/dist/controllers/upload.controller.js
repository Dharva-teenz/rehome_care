"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUploadSignature = void 0;
const env_js_1 = require("../config/env.js");
const upload_js_1 = require("../utils/upload.js");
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
        const signatureData = (0, upload_js_1.buildUploadSignature)({
            userId: req.user.userId,
            apiSecret,
            now: Date.now(),
        });
        res.status(200).json({
            success: true,
            data: {
                ...signatureData,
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
