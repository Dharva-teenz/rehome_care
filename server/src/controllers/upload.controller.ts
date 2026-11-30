import { Request, Response } from 'express';
import crypto from 'crypto';
import { config } from '../config/env.js';
import { AuthenticatedRequest } from '../middleware/auth.middleware.js';

/**
 * Backend-mediated Cloudinary upload signature generation.
 * NEVER exposes Cloudinary API secret on the client.
 */
export const getUploadSignature = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const timestamp = Math.round(new Date().getTime() / 1000);
    const folder = 'rehome_care_pets';

    // Cloudinary signature formula: sha1(params_alphabetical + api_secret)
    const signatureString = `folder=${folder}&timestamp=${timestamp}${config.cloudinary.apiSecret}`;
    const signature = crypto.createHash('sha1').update(signatureString).digest('hex');

    res.status(200).json({
      success: true,
      data: {
        timestamp,
        signature,
        folder,
        apiKey: config.cloudinary.apiKey,
        cloudName: config.cloudinary.cloudName,
      },
    });
  } catch (error) {
    console.error('[Upload Signature Error]', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate media upload credentials',
    });
  }
};
