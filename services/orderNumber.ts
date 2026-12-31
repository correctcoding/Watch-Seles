// Order number generator: short, unique, hard to guess (crypto random).
import { randomBytes } from "crypto";

// No 0/O/1/I — easy to read over the phone.
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export function generateOrderNumber(): string {
  const bytes = randomBytes(8);
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return `SC-${code.slice(0, 4)}-${code.slice(4)}`;
}
