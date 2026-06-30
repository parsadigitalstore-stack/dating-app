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
    name: 'سارا',
    birthDate: '1997-04-12',
    gender: 'female',
    interestedIn: 'everyone',
    city: 'تهران',
    bio: 'عاشق قهوه، کتاب و پیاده‌روی. دنبال گفتگوی واقعی می‌گردم.',
    photoUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=600&q=80',
  },
  {
    email: 'ali@example.com',
    name: 'علی',
    birthDate: '1994-09-03',
    gender: 'male',
    interestedIn: 'everyone',
    city: 'شیراز',
    bio: 'کوه‌نوردی و غذای خوب. عاشق سگ‌ها.',
    photoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=600&q=80',
  },
  {
    email: 'niloofar@example.com',
    name: 'نیلوفر',
    birthDate: '1999-01-22',
    gender: 'female',
    interestedIn: 'male',
    city: 'اصفهان',
    bio: 'هنرمند و خیال‌پرداز. آهنگ مورد علاقه‌ات رو بهم بگو.',
    photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&q=80',
  },
  {
    email: 'reza@example.com',
    name: 'رضا',
    birthDate: '1992-06-18',
    gender: 'male',
    interestedIn: 'female',
    city: 'تهران',
    bio: 'روزها مهندس، شب‌ها گیتاریست.',
    photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80',
  },
  {
    email: 'maryam@example.com',
    name: 'مریم',
    birthDate: '1996-11-05',
    gender: 'female',
    interestedIn: 'everyone',
    city: 'تبریز',
    bio: 'یوگا، سفر و جاده‌زدن‌های بی‌برنامه.',
    photoUrl: 'https://images.unsplash.com/photo-1502823403499-6ccfcf4fb453?w=600&q=80',
  },
  {
    email: 'kian@example.com',
    name: 'کیان',
    birthDate: '1995-02-27',
    gender: 'male',
    interestedIn: 'everyone',
    city: 'مشهد',
    bio: 'عاشق غذا و عکاس آماتور.',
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
console.log(`All demo accounts use the password: ${password}`);
