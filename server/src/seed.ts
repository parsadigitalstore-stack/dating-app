import bcrypt from 'bcryptjs';
import { db } from './db.js';
import type { Gender, Preference } from './types.js';

interface SeedUser {
  email: string;
  name: string;
  birthDate: string;
  gender: Gender;
  interestedIn: Preference;
  city: string;
  bio: string;
  photoUrl: string;
}

const password = 'password123';

const users: SeedUser[] = [
  {
    email: 'sara@example.com',
    name: 'Sara',
    birthDate: '1997-04-12',
    gender: 'female',
    interestedIn: 'everyone',
    city: 'Tehran',
    bio: 'Coffee, books, and long walks. Looking for genuine conversations.',
    photoUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=600&q=80',
  },
  {
    email: 'ali@example.com',
    name: 'Ali',
    birthDate: '1994-09-03',
    gender: 'male',
    interestedIn: 'everyone',
    city: 'Shiraz',
    bio: 'Mountain hikes and good food. Dog person.',
    photoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=600&q=80',
  },
  {
    email: 'niloofar@example.com',
    name: 'Niloofar',
    birthDate: '1999-01-22',
    gender: 'female',
    interestedIn: 'male',
    city: 'Isfahan',
    bio: 'Artist & dreamer. Tell me your favorite song.',
    photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&q=80',
  },
  {
    email: 'reza@example.com',
    name: 'Reza',
    birthDate: '1992-06-18',
    gender: 'male',
    interestedIn: 'female',
    city: 'Tehran',
    bio: 'Engineer by day, guitarist by night.',
    photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80',
  },
  {
    email: 'maryam@example.com',
    name: 'Maryam',
    birthDate: '1996-11-05',
    gender: 'female',
    interestedIn: 'everyone',
    city: 'Tabriz',
    bio: 'Yoga, travel, and spontaneous road trips.',
    photoUrl: 'https://images.unsplash.com/photo-1502823403499-6ccfcf4fb453?w=600&q=80',
  },
  {
    email: 'kian@example.com',
    name: 'Kian',
    birthDate: '1995-02-27',
    gender: 'male',
    interestedIn: 'everyone',
    city: 'Mashhad',
    bio: 'Foodie and amateur photographer.',
    photoUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=600&q=80',
  },
];

const insert = db.prepare(
  `INSERT INTO users (email, password_hash, name, birth_date, gender, interested_in, bio, city, photo_url)
   VALUES (@email, @passwordHash, @name, @birthDate, @gender, @interestedIn, @bio, @city, @photoUrl)
   ON CONFLICT(email) DO NOTHING`,
);

let added = 0;
for (const u of users) {
  const result = insert.run({
    ...u,
    passwordHash: bcrypt.hashSync(password, 10),
  });
  added += result.changes;
}

console.log(`Seed complete. Added ${added} new demo users.`);
console.log(`All demo accounts use password: ${password}`);
