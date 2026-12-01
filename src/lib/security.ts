/**
 * Security utilities aligned with OWASP Top 10 best practices
 * for client-side static Next.js applications.
 */

const ALLOWED_URL_PROTOCOLS = new Set(['http:', 'https:']);

const ALLOWED_UPLOAD_EXTENSIONS = new Set([
  '.pdf',
  '.doc',
  '.docx',
  '.xls',
  '.xlsx',
  '.png',
  '.jpg',
  '.jpeg',
]);

const ALLOWED_UPLOAD_MIME_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'image/png',
  'image/jpeg',
]);

export const MAX_UPLOAD_SIZE_BYTES = 35 * 1024 * 1024; // 35 MB

/**
 * Validates and sanitizes an external URL to prevent XSS via javascript:, data:, or vbscript: URIs.
 * Returns null if the URL is invalid or uses a disallowed protocol.
 */
export function sanitizeExternalUrl(rawUrl?: string | null): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (!ALLOWED_URL_PROTOCOLS.has(parsed.protocol)) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Strips sensitive credential fields (such as password) before persisting user state
 * in browser storage (localStorage).
 */
export function sanitizeStoredUser<T extends Record<string, unknown>>(
  user: T | null | undefined
): Omit<T, 'password'> | null {
  if (!user || typeof user !== 'object') return null;
  const safeUser = { ...user };
  delete safeUser.password;
  return safeUser as Omit<T, 'password'>;
}

/**
 * Validates uploaded files against extension, MIME type, and size limits
 * before reading or transmitting them.
 */
export function validateUploadFile(file: File): { valid: boolean; error?: string } {
  if (!file) {
    return { valid: false, error: 'ไม่พบไฟล์ที่เลือก' };
  }

  if (file.size <= 0) {
    return { valid: false, error: 'ไฟล์มีขนาด 0 ไบต์ ไม่สามารถอัปโหลดได้' };
  }

  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    return { valid: false, error: 'ไฟล์มีขนาดใหญ่เกินไป (สูงสุด 35 MB)' };
  }

  const lowerName = file.name.toLowerCase();
  const dotIndex = lowerName.lastIndexOf('.');
  const ext = dotIndex >= 0 ? lowerName.slice(dotIndex) : '';

  if (!ALLOWED_UPLOAD_EXTENSIONS.has(ext)) {
    return {
      valid: false,
      error: 'รองรับเฉพาะไฟล์ PDF, Word (.doc/.docx), Excel (.xls/.xlsx) และรูปภาพ (.png/.jpg/.jpeg) เท่านั้น',
    };
  }

  // Some browsers/OS combinations omit file.type for certain Office formats; allow empty MIME only when extension is valid
  if (file.type && !ALLOWED_UPLOAD_MIME_TYPES.has(file.type)) {
    return {
      valid: false,
      error: 'ประเภทไฟล์ (MIME type) ไม่ได้รับอนุญาต',
    };
  }

  return { valid: true };
}

/**
 * Normalizes user-provided text by stripping ASCII control characters and enforcing a max length.
 */
export function sanitizeTextInput(value: string, maxLength = 500): string {
  return value
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, maxLength);
}
