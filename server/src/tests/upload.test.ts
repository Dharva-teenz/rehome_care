import crypto from 'crypto';
import { describe, expect, it } from 'vitest';
import { UPLOAD_FOLDER, buildUploadSignature } from '../utils/upload.js';
import {
  buildCloudinaryFormFields,
  classifyCloudinaryError,
  getImageExtension,
  getUploadFailureMessage,
  isValidUploadSignature,
  normalizeImageMimeType,
  parseCloudinaryUploadResponse,
  sanitizeUploadFileName,
} from '../../../mobile/src/services/upload.ts';

describe('Cloudinary signed upload', () => {
  it('signs folder, public_id, and timestamp in sorted order', () => {
    const apiSecret = 'unit_test_secret';
    const result = buildUploadSignature({
      userId: 'owner id|123',
      apiSecret,
      now: 1_700_000_000_000,
      publicId: 'owner_id_123/fixed-id',
    });

    const signatureBase =
      `folder=${UPLOAD_FOLDER}` +
      `&public_id=${result.publicId}` +
      `&timestamp=${result.timestamp}`;
    const expectedSignature = crypto
      .createHash('sha1')
      .update(`${signatureBase}${apiSecret}`)
      .digest('hex');

    expect(result.timestamp).toBe(1_700_000_000);
    expect(result.folder).toBe('rehome_care_pets');
    expect(result.publicId).toBe('owner_id_123/fixed-id');
    expect(result.signature).toBe(expectedSignature);
    expect(JSON.stringify(result)).not.toContain('apiSecret');
  });

  it('uses only signed Cloudinary field names on the client', () => {
    const signature = {
      timestamp: 1_700_000_000,
      signature: 'signed-value',
      folder: 'rehome_care_pets',
      publicId: 'owner/uuid',
      apiKey: 'public-key',
      cloudName: 'demo-cloud',
    };

    expect(buildCloudinaryFormFields(signature)).toEqual({
      api_key: 'public-key',
      timestamp: '1700000000',
      signature: 'signed-value',
      folder: 'rehome_care_pets',
      public_id: 'owner/uuid',
    });
    expect(isValidUploadSignature(signature)).toBe(true);
    expect(isValidUploadSignature({ ...signature, signature: '' })).toBe(false);
  });

  it('normalizes Android picker MIME types and filenames', () => {
    expect(normalizeImageMimeType('image/HEIC')).toBe('image/heic');
    expect(normalizeImageMimeType(undefined)).toBe('image/jpeg');
    expect(getImageExtension('image/jpeg')).toBe('jpg');
    expect(getImageExtension('image/heic')).toBe('heic');
    expect(sanitizeUploadFileName('IMG_2026-12-01.jpg', 'image/jpeg')).toBe(
      'IMG_2026-12-01.jpg'
    );
    expect(sanitizeUploadFileName('../bad name.png', 'image/png')).toBe('bad_name.png');
  });

  it('parses successful and failed Cloudinary upload responses', () => {
    const successful = parseCloudinaryUploadResponse(200, true, {
      secure_url: 'https://res.cloudinary.com/demo/image/upload/v1/pet.jpg',
    });
    expect(successful.secureUrl).toBe('https://res.cloudinary.com/demo/image/upload/v1/pet.jpg');
    expect(successful.reason).toBeNull();

    const rejected = parseCloudinaryUploadResponse(400, false, {
      error: { message: 'Signature mismatch' },
    });
    expect(rejected.secureUrl).toBeNull();
    expect(rejected.reason).toBe('signature');
    expect(getUploadFailureMessage(rejected.reason ?? 'unknown')).toContain('verification failed');

    const malformed = parseCloudinaryUploadResponse(200, true, {
      secure_url: 'http://insecure.example/pet.jpg',
    });
    expect(malformed.reason).toBe('response');
  });

  it('classifies Cloudinary status and rate-limit errors', () => {
    expect(classifyCloudinaryError(null, 401)).toBe('signature');
    expect(classifyCloudinaryError(null, 413)).toBe('file');
    expect(classifyCloudinaryError(null, 429)).toBe('rate_limit');
    expect(classifyCloudinaryError(null, 503)).toBe('server');
    expect(classifyCloudinaryError('Unsupported image format', 400)).toBe('file');
  });
});
