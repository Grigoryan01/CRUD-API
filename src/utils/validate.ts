import { validate as uuidValidate, version as uuidVersion } from 'uuid';

export function isValidUuid(id: string): boolean {
  return uuidValidate(id) && uuidVersion(id) === 4;
}

export function isValidUserPayload(payload: unknown): payload is {
  username: string;
  age: number;
  hobbies: string[];
} {
  if (typeof payload !== 'object' || payload === null) return false;
  const p = payload as Record<string, unknown>;
  if (typeof p.username !== 'string') return false;
  if (typeof p.age !== 'number' || Number.isNaN(p.age)) return false;
  if (!Array.isArray(p.hobbies)) return false;
  if (!p.hobbies.every((h) => typeof h === 'string')) return false;
  return true;
}


