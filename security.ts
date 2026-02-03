
/**
 * SECURITY UTILITY LAYER
 * Handles input sanitization, simulation of hashing, and validation.
 */

// Simple XSS sanitizer to prevent script injection in user content
export const sanitizeInput = (input: string): string => {
  if (!input) return '';
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};

// Simulate bcrypt/argon2 password hashing
// In a real app, this happens server-side.
export const hashPassword = async (password: string): Promise<string> => {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + "BK_SALT_V1");
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
};

// Validate password strength
export const validatePasswordStrength = (password: string): boolean => {
  // Min 8 chars, at least one number and one letter
  const re = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/;
  return re.test(password);
};

// Rate Limiter Simulation (Token Bucket)
const rateLimitMap = new Map<string, number[]>();

export const checkRateLimit = (ipOrUserId: string, limit: number, windowMs: number): boolean => {
  const now = Date.now();
  const timestamps = rateLimitMap.get(ipOrUserId) || [];
  
  // Filter out old timestamps
  const validTimestamps = timestamps.filter(t => now - t < windowMs);
  
  if (validTimestamps.length >= limit) {
    return false;
  }
  
  validTimestamps.push(now);
  rateLimitMap.set(ipOrUserId, validTimestamps);
  return true;
};
