import { Response } from 'express';
import { config } from '../config/env.js';
import { AuthenticatedRequest } from '../middleware/auth.middleware.js';
import { buildUploadSignature } from '../utils/upload.js';

export const getUploadSignature = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    const { cloudName, apiKey, apiSecret } = config.cloudinary;
    if (!cloudName || !apiKey || !apiSecret) {
      res.status(500).json({ success: false, message: 'Media upload service is not configured' });
      return;
    }

    const signatureData = buildUploadSignature({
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
  } catch (error) {
    const errorName = error instanceof Error ? error.name : 'UnknownError';
    console.error(`[Upload Signature Error] ${errorName}`);
    res.status(500).json({
      success: false,
      message: 'Failed to generate media upload credentials',
    });
  }
};
