"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUploadSignature = void 0;
const crypto_1 = __importDefault(require("crypto"));
const env_js_1 = require("../config/env.js");
/**
 * Backend-mediated Cloudinary upload signature generation.
 * NEVER exposes Cloudinary API secret on the client.
 */
const getUploadSignature = async (req, res) => {
    try {
        const timestamp = Math.round(new Date().getTime() / 1000);
        const folder = 'rehome_care_pets';
        // Cloudinary signature formula: sha1(params_alphabetical + api_secret)
        const signatureString = `folder=${folder}&timestamp=${timestamp}${env_js_1.config.cloudinary.apiSecret}`;
        const signature = crypto_1.default.createHash('sha1').update(signatureString).digest('hex');
        res.status(200).json({
            success: true,
            data: {
                timestamp,
                signature,
                folder,
                apiKey: env_js_1.config.cloudinary.apiKey,
                cloudName: env_js_1.config.cloudinary.cloudName,
            },
        });
    }
    catch (error) {
        console.error('[Upload Signature Error]', error);
        res.status(500).json({
            success: false,
            message: 'Failed to generate media upload credentials',
        });
    }
};
exports.getUploadSignature = getUploadSignature;
