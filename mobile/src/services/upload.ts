export interface UploadSignature {
  timestamp: number;
  signature: string;
  folder: string;
  publicId: string;
  apiKey: string;
  cloudName: string;
}

export type UploadFailureReason =
  | 'auth'
  | 'credentials'
  | 'file'
  | 'network'
  | 'rate_limit'
  | 'response'
  | 'server'
  | 'signature'
  | 'unknown';

export class UploadError extends Error {
  readonly reason: UploadFailureReason;

  constructor(reason: UploadFailureReason) {
    super(reason);
    this.reason = reason;
  }
}

const asRecord = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === 'object' ? (value as Record<string, unknown>) : null;

const mimeTypePattern = /^image\/[a-z0-9.+-]+$/i;

const mimeExtensionMap: Record<string, string> = {
  jpeg: 'jpg',
  jpg: 'jpg',
  png: 'png',
  webp: 'webp',
  gif: 'gif',
  bmp: 'bmp',
  heic: 'heic',
  heif: 'heif',
};

const allowedExtensions = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'heic', 'heif']);

export const normalizeImageMimeType = (mimeType?: string | null): string => {
  const normalized = mimeType?.trim().toLowerCase();
  return normalized && mimeTypePattern.test(normalized) ? normalized : 'image/jpeg';
};

export const getImageExtension = (mimeType?: string | null): string => {
  const subtype = normalizeImageMimeType(mimeType).split('/')[1];
  const mapped = mimeExtensionMap[subtype] ?? subtype.replace(/[^a-z0-9]/g, '').slice(0, 8);
  return allowedExtensions.has(mapped) ? mapped : 'jpg';
};

export const sanitizeUploadFileName = (fileName?: string | null, mimeType?: string | null): string => {
  const extension = getImageExtension(mimeType);
  const base = (fileName ?? '')
    .trim()
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 48);
  return `${base || 'pet-photo'}.${extension}`;
};

export const isValidUploadSignature = (value: unknown): value is UploadSignature => {
  const candidate = asRecord(value);
  return Boolean(
    candidate &&
      typeof candidate.timestamp === 'number' &&
      Number.isFinite(candidate.timestamp) &&
      typeof candidate.signature === 'string' &&
      candidate.signature &&
      typeof candidate.folder === 'string' &&
      candidate.folder &&
      typeof candidate.publicId === 'string' &&
      candidate.publicId &&
      typeof candidate.apiKey === 'string' &&
      candidate.apiKey &&
      typeof candidate.cloudName === 'string' &&
      candidate.cloudName
  );
};

export const buildCloudinaryFormFields = (signature: UploadSignature): Record<string, string> => ({
  api_key: signature.apiKey,
  timestamp: String(signature.timestamp),
  signature: signature.signature,
  folder: signature.folder,
  public_id: signature.publicId,
});

const extractCloudinaryErrorMessage = (payload: unknown): string | null => {
  const record = asRecord(payload);
  if (!record) {
    return null;
  }

  if (typeof record.message === 'string') {
    return record.message;
  }

  const error = asRecord(record.error);
  if (error && typeof error.message === 'string') {
    return error.message;
  }

  return typeof record.error === 'string' ? record.error : null;
};

const classifyStatus = (status: number): UploadFailureReason => {
  if (status === 401 || status === 403) {
    return 'signature';
  }
  if (status === 413) {
    return 'file';
  }
  if (status === 429) {
    return 'rate_limit';
  }
  if (status >= 500) {
    return 'server';
  }
  return 'response';
};

export const classifyCloudinaryError = (
  message: string | null,
  status: number
): UploadFailureReason => {
  if (!message) {
    return classifyStatus(status);
  }

  const normalized = message.toLowerCase();
  if (normalized.includes('signature') || normalized.includes('api key')) {
    return 'signature';
  }
  if (normalized.includes('rate') || normalized.includes('limit')) {
    return 'rate_limit';
  }
  if (normalized.includes('not allowed')) {
    return 'signature';
  }
  if (
    normalized.includes('file') ||
    normalized.includes('format') ||
    normalized.includes('size') ||
    normalized.includes('resource') ||
    normalized.includes('support')
  ) {
    return 'file';
  }
  return classifyStatus(status);
};

export const parseCloudinaryUploadResponse = (
  status: number,
  ok: boolean,
  payload: unknown
): { secureUrl: string | null; reason: UploadFailureReason | null } => {
  const record = asRecord(payload);
  const secureUrl =
    typeof record?.secure_url === 'string' && record.secure_url.startsWith('https://')
      ? record.secure_url
      : null;

  if (ok && secureUrl) {
    return { secureUrl, reason: null };
  }

  if (!ok) {
    return {
      secureUrl: null,
      reason: classifyCloudinaryError(extractCloudinaryErrorMessage(payload), status),
    };
  }

  return { secureUrl: null, reason: 'response' };
};

export const getUploadFailureMessage = (reason: UploadFailureReason): string => {
  switch (reason) {
    case 'auth':
      return 'Your session has expired. Please sign in again and retry.';
    case 'credentials':
      return 'Photo upload is temporarily unavailable. Please try again later.';
    case 'file':
      return 'That photo could not be processed. Please try another image.';
    case 'network':
      return 'Unable to reach the upload service. Please check your connection and try again.';
    case 'rate_limit':
      return 'Too many upload attempts. Please wait a moment and try again.';
    case 'response':
      return 'The upload service returned an invalid response. Please try again.';
    case 'server':
      return 'Photo upload is temporarily unavailable. Please try again later.';
    case 'signature':
      return 'Upload verification failed. Please retry.';
    default:
      return 'We could not upload that photo. Please check your connection and try again.';
  }
};
