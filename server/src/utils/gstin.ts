// src/utils/gstin.ts
// Lightweight GSTIN format + checksum validator (mirrors gstin-toolkit's core logic).

const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
const CHAR_CODES = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// First two digits of a GSTIN = state code (official GST state code list, partial — extend as needed).
export const GST_STATE_CODES: Record<string, string> = {
  "01": "Jammu and Kashmir", "02": "Himachal Pradesh", "03": "Punjab", "04": "Chandigarh",
  "05": "Uttarakhand", "06": "Haryana", "07": "Delhi", "08": "Rajasthan",
  "09": "Uttar Pradesh", "10": "Bihar", "19": "West Bengal", "21": "Odisha",
  "23": "Madhya Pradesh", "24": "Gujarat", "27": "Maharashtra", "29": "Karnataka",
  "32": "Kerala", "33": "Tamil Nadu", "36": "Telangana", "37": "Andhra Pradesh",
};

export function isValidGstinFormat(gstin: string): boolean {
  return GSTIN_REGEX.test(gstin);
}

/** GSTIN checksum: weighted modulo-36 algorithm over the first 14 characters. */
export function isValidGstinChecksum(gstin: string): boolean {
  if (gstin.length !== 15) return false;
  const input = gstin.slice(0, 14);
  const providedCheckDigit = gstin[14];

  let factor = 2;
  let sum = 0;
  for (let i = input.length - 1; i >= 0; i--) {
    const code = CHAR_CODES.indexOf(input[i]);
    if (code === -1) return false;
    let value = code * factor;
    factor = factor === 2 ? 1 : 2;
    value = Math.floor(value / 36) + (value % 36);
    sum += value;
  }
  const checkDigit = CHAR_CODES[(36 - (sum % 36)) % 36];
  return checkDigit === providedCheckDigit;
}

export function validateGstin(gstin: string): { valid: boolean; reason?: string } {
  if (!isValidGstinFormat(gstin)) return { valid: false, reason: "Invalid GSTIN format" };
  if (!isValidGstinChecksum(gstin)) return { valid: false, reason: "Invalid GSTIN checksum" };
  return { valid: true };
}

export function stateFromGstin(gstin: string): string {
  const code = gstin.slice(0, 2);
  return GST_STATE_CODES[code] ?? `Unknown (code ${code})`;
}