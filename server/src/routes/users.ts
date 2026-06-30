import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db.js';
import { requireAuth, type AuthedRequest } from '../auth.js';
import { toPublicProfile } from '../profile.js';
import type { UserRow } from '../types.js';

export const usersRouter = Router();

usersRouter.use(requireAuth);

usersRouter.get('/me', (req: AuthedRequest, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId) as
    | UserRow
    | undefined;
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  res.json({ profile: toPublicProfile(user) });
});

const updateSchema = z.object({
  name: z.string().min(1).max(60).optional(),
  bio: z.string().max(500).optional(),
  city: z.string().max(80).optional(),
  interestedIn: z.enum(['male', 'female', 'everyone']).optional(),
  photoUrl: z.string().url().optional().or(z.literal('')),
});

usersRouter.patch('/me', (req: AuthedRequest, res) => {
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid input' });
    return;
  }
  const data = parsed.data;
  db.prepare(
    `UPDATE users SET
       name = COALESCE(@name, name),
       bio = COALESCE(@bio, bio),
       city = COALESCE(@city, city),
       interested_in = COALESCE(@interestedIn, interested_in),
       photo_url = COALESCE(@photoUrl, photo_url)
     WHERE id = @id`,
  ).run({
    name: data.name ?? null,
    bio: data.bio ?? null,
    city: data.city ?? null,
    interestedIn: data.interestedIn ?? null,
    photoUrl: data.photoUrl ?? null,
    id: req.userId,
  });

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId) as UserRow;
  res.json({ profile: toPublicProfile(user) });
});

/**
 * Returns candidate profiles to swipe on: respects the current user's
 * gender preference, excludes already-swiped users and the user themselves.
 */
usersRouter.get('/discover', (req: AuthedRequest, res) => {
  const me = db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId) as UserRow;

  const genderFilter =
    me.interested_in === 'everyone' ? ['male', 'female', 'other'] : [me.interested_in];
  const placeholders = genderFilter.map(() => '?').join(', ');

  const rows = db
    .prepare(
      `SELECT * FROM users
       WHERE id != ?
         AND gender IN (${placeholders})
         AND id NOT IN (SELECT target_id FROM swipes WHERE swiper_id = ?)
       ORDER BY created_at DESC
       LIMIT 50`,
    )
    .all(me.id, ...genderFilter, me.id) as UserRow[];

  res.json({ profiles: rows.map(toPublicProfile) });
});
