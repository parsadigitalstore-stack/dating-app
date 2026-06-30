import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth, type AuthedRequest } from '../auth.js';
import { toPublicProfile } from '../profile.js';
import type { MatchRow, MessageRow, UserRow } from '../types.js';

export const matchesRouter = Router();

matchesRouter.use(requireAuth);

/** Returns the match row if the user is a participant, otherwise null. */
export function getMatchForUser(matchId: number, userId: number): MatchRow | null {
  const match = db.prepare('SELECT * FROM matches WHERE id = ?').get(matchId) as
    | MatchRow
    | undefined;
  if (!match) return null;
  if (match.user_a !== userId && match.user_b !== userId) return null;
  return match;
}

matchesRouter.get('/', (req: AuthedRequest, res) => {
  const me = req.userId as number;
  const matches = db
    .prepare(
      `SELECT * FROM matches WHERE user_a = ? OR user_b = ? ORDER BY created_at DESC`,
    )
    .all(me, me) as MatchRow[];

  const result = matches.map((match) => {
    const otherId = match.user_a === me ? match.user_b : match.user_a;
    const other = db.prepare('SELECT * FROM users WHERE id = ?').get(otherId) as UserRow;
    const lastMessage = db
      .prepare(
        'SELECT * FROM messages WHERE match_id = ? ORDER BY created_at DESC LIMIT 1',
      )
      .get(match.id) as MessageRow | undefined;
    return {
      id: match.id,
      profile: toPublicProfile(other),
      lastMessage: lastMessage?.body ?? null,
      lastMessageAt: lastMessage?.created_at ?? null,
    };
  });

  res.json({ matches: result });
});

matchesRouter.get('/:id/messages', (req: AuthedRequest, res) => {
  const matchId = Number(req.params.id);
  const match = getMatchForUser(matchId, req.userId as number);
  if (!match) {
    res.status(404).json({ error: 'Match not found' });
    return;
  }
  const messages = db
    .prepare('SELECT * FROM messages WHERE match_id = ? ORDER BY created_at ASC')
    .all(matchId) as MessageRow[];
  res.json({
    messages: messages.map((m) => ({
      id: m.id,
      senderId: m.sender_id,
      body: m.body,
      createdAt: m.created_at,
    })),
  });
});
