import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { db } from '../db.js';
import { signToken } from '../auth.js';
import { toPublicProfile } from '../profile.js';
import type { UserRow } from '../types.js';

export const authRouter = Router();

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1).max(60),
  birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD'),
  gender: z.enum(['male', 'female', 'other']),
  interestedIn: z.enum(['male', 'female', 'everyone']),
  bio: z.string().max(500).optional(),
  city: z.string().max(80).optional(),
  photoUrl: z.string().url().optional().or(z.literal('')),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

authRouter.post('/register', (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Invalid input' });
    return;
  }
  const data = parsed.data;

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(data.email);
  if (existing) {
    res.status(409).json({ error: 'Email already registered' });
    return;
  }

  const passwordHash = bcrypt.hashSync(data.password, 10);
  const result = db
    .prepare(
      `INSERT INTO users (email, password_hash, name, birth_date, gender, interested_in, bio, city, photo_url)
       VALUES (@email, @passwordHash, @name, @birthDate, @gender, @interestedIn, @bio, @city, @photoUrl)`,
    )
    .run({
      email: data.email,
      passwordHash,
      name: data.name,
      birthDate: data.birthDate,
      gender: data.gender,
      interestedIn: data.interestedIn,
      bio: data.bio ?? '',
      city: data.city ?? '',
      photoUrl: data.photoUrl ?? '',
    });

  const user = db
    .prepare('SELECT * FROM users WHERE id = ?')
    .get(result.lastInsertRowid) as UserRow;
  const token = signToken(user.id);
  res.status(201).json({ token, profile: toPublicProfile(user) });
});

authRouter.post('/login', (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid input' });
    return;
  }
  const { email, password } = parsed.data;

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as
    | UserRow
    | undefined;
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    res.status(401).json({ error: 'Invalid email or password' });
    return;
  }

  const token = signToken(user.id);
  res.json({ token, profile: toPublicProfile(user) });
});
