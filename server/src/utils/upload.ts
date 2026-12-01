import crypto from 'crypto';

export const UPLOAD_FOLDER = 'rehome_care_pets';

export interface UploadSignatureInput {
  userId: string;
  apiSecret: string;
  now?: number;
  publicId?: string;
}

export interface UploadSignaturePayload {
  timestamp: number;
  folder: string;
  publicId: string;
  signature: string;
}

export const buildUploadSignature = ({
  userId,
  apiSecret,
  now = Date.now(),
  publicId,
}: UploadSignatureInput): UploadSignaturePayload => {
  const timestamp = Math.round(now / 1000);
  const folder = UPLOAD_FOLDER;
  const userSegment = userId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64) || 'user';
  const finalPublicId = publicId ?? `${userSegment}/${crypto.randomUUID()}`;

  const paramsToSign: Record<string, string> = {
    folder,
    public_id: finalPublicId,
    timestamp: String(timestamp),
  };

  const signatureBase = Object.entries(paramsToSign)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, value]) => `${key}=${value}`)
    .join('&');

  const signature = crypto
    .createHash('sha1')
    .update(`${signatureBase}${apiSecret}`)
    .digest('hex');

  return {
    timestamp,
    folder,
    publicId: finalPublicId,
    signature,
  };
};
