import { randomBytes } from 'crypto';

export function generateId(prefix = 'gen'): string {
  const bytes = randomBytes(8).toString('hex');
  return `${prefix}_${bytes}`;
}
