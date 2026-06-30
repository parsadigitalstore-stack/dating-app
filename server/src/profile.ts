import { age } from './auth.js';
import type { PublicProfile, UserRow } from './types.js';

export function toPublicProfile(row: UserRow): PublicProfile {
  return {
    id: row.id,
    name: row.name,
    age: age(row.birth_date),
    gender: row.gender,
    bio: row.bio,
    city: row.city,
    photoUrl: row.photo_url,
  };
}
