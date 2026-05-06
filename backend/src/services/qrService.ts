import crypto from 'crypto';

/**
 * Generates a unique, opaque QR token.
 * Uses crypto.randomBytes for security — never exposes vehicle/user IDs.
 */
export function generateQrToken(): string {
  return crypto.randomBytes(12).toString('base64url'); // 16 chars, URL-safe
}

/**
 * Generates a 6-digit OTP
 */
export function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Hash an OTP for storage (simple SHA256 — sufficient for short-lived OTPs)
 */
export function hashOtp(otp: string): string {
  return crypto.createHash('sha256').update(otp).digest('hex');
}

/**
 * Verify an OTP against its hash
 */
export function verifyOtpHash(otp: string, hash: string): boolean {
  return hashOtp(otp) === hash;
}
