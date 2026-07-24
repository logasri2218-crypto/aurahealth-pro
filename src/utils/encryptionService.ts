/**
 * Encryption & PII Masking utility for healthcare security compliance
 */

export function encryptPHI(text: string): string {
  // Simple Base64 + custom salt simulation for client PII masking
  const salt = 'AURA_HEALTH_SECURE_';
  return btoa(salt + text);
}

export function decryptPHI(encryptedText: string): string {
  try {
    const raw = atob(encryptedText);
    return raw.replace('AURA_HEALTH_SECURE_', '');
  } catch {
    return 'ENCRYPTED_DATA';
  }
}

export function hashPatientID(name: string, age: number): string {
  let hash = 0;
  const str = `${name}-${age}`;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  const code = Math.abs(hash % 9000) + 1000;
  return `PT-${code}-X`;
}

export function maskPhoneNumber(phone: string): string {
  if (!phone || phone.length < 6) return '+91 ••••• ••••';
  return phone.slice(0, 4) + ' ••• •' + phone.slice(-2);
}
