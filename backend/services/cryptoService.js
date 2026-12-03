const crypto = require('crypto');
const env = require('../config/env');

function getKeyBuffer() {
  return crypto.createHash('sha256').update(env.DATA_ENCRYPTION_KEY).digest();
}

function encryptText(plainText) {
  if (!plainText) return null;
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', getKeyBuffer(), iv);
  const encrypted = Buffer.concat([cipher.update(String(plainText), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`;
}

function decryptText(payload) {
  if (!payload || !payload.includes(':')) return payload;
  const [ivHex, tagHex, encHex] = payload.split(':');
  const decipher = crypto.createDecipheriv('aes-256-gcm', getKeyBuffer(), Buffer.from(ivHex, 'hex'));
  decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
  const decrypted = Buffer.concat([decipher.update(Buffer.from(encHex, 'hex')), decipher.final()]);
  return decrypted.toString('utf8');
}

/**
 * Strictly enforce Aadhaar Data Minimization (Section 4 & 23):
 * Never store full 12-digit Aadhaar numbers or biometrics.
 */
function sanitizeAadhaarLast4(input) {
  if (!input) return '';
  const digits = String(input).replace(/\D/g, '');
  return digits.slice(-4);
}

function stripFullAadhaarFromObject(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  const clean = {};
  for (const [k, v] of Object.entries(obj)) {
    const lowerKey = k.toLowerCase();
    if (lowerKey.includes('biometric') || lowerKey.includes('fingerprint') || lowerKey.includes('iris')) {
      continue; // Never persist biometric fields
    }
    if (lowerKey.includes('aadhaar') && typeof v === 'string') {
      const digits = v.replace(/\D/g, '');
      clean[k] = digits.length >= 4 ? `XXXX-XXXX-${digits.slice(-4)}` : v;
    } else {
      clean[k] = v;
    }
  }
  return clean;
}

module.exports = {
  encryptText,
  decryptText,
  sanitizeAadhaarLast4,
  stripFullAadhaarFromObject
};
