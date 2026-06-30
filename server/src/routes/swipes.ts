import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db.js';
import { requireAuth, type AuthedRequest } from '../auth.js';
import { toPublicProfile } from '../profile.js';
import type { MatchRow, UserRow } from '../types.js';

export const swipesRouter = Router();

swipesRouter.use(requireAuth);

const swipeSchema = z.object({
  targetId: z.number().int().positive(),
  liked: z.boolean(),
});

swipesRouter.post('/', (req: AuthedRequest, res) => {
  const parsed = swipeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid input' });
    return;
  }
  const me = req.userId as number;
  const { targetId, liked } = parsed.data;

  if (targetId === me) {
    res.status(400).json({ error: 'Cannot swipe on yourself' });
    return;
  }

  const target = db.prepare('SELECT * FROM users WHERE id = ?').get(targetId) as
    | UserRow
    | undefined;
  if (!target) {
    res.status(404).json({ error: 'Target user not found' });
    return;
  }

  db.prepare(
    `INSERT INTO swipes (swiper_id, target_id, liked)
     VALUES (?, ?, ?)
     ON CONFLICT(swiper_id, target_id) DO UPDATE SET liked = excluded.liked`,
  ).run(me, targetId, liked ? 1 : 0);

  if (!liked) {
    res.json({ match: null });
    return;
  }

  const reciprocal = db
    .prepare('SELECT liked FROM swipes WHERE swiper_id = ? AND target_id = ?')
    .get(targetId, me) as { liked: number } | undefined;

  if (!reciprocal || reciprocal.liked !== 1) {
    res.json({ match: null });
    return;
  }

  const userA = Math.min(me, targetId);
  const userB = Math.max(me, targetId);
  db.prepare(
    `INSERT INTO matches (user_a, user_b) VALUES (?, ?)
     ON CONFLICT(user_a, user_b) DO NOTHING`,
  ).run(userA, userB);

  const match = db
    .prepare('SELECT * FROM matches WHERE user_a = ? AND user_b = ?')
    .get(userA, userB) as MatchRow;

  res.json({ match: { id: match.id, profile: toPublicProfile(target) } });
});
