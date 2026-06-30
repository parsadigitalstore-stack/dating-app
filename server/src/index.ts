import express from 'express';
import cors from 'cors';
import { createServer } from 'node:http';
import { Server } from 'socket.io';
import { config } from './config.js';
import { db } from './db.js';
import { verifyToken } from './auth.js';
import { authRouter } from './routes/auth.js';
import { usersRouter } from './routes/users.js';
import { swipesRouter } from './routes/swipes.js';
import { matchesRouter, getMatchForUser } from './routes/matches.js';
import type { MessageRow } from './types.js';

const app = express();
app.use(cors({ origin: config.clientOrigin }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRouter);
app.use('/api/users', usersRouter);
app.use('/api/swipes', swipesRouter);
app.use('/api/matches', matchesRouter);

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: config.clientOrigin },
});

io.use((socket, next) => {
  const token = socket.handshake.auth?.token as string | undefined;
  const payload = token ? verifyToken(token) : null;
  if (!payload) {
    next(new Error('Authentication required'));
    return;
  }
  socket.data.userId = payload.userId;
  next();
});

io.on('connection', (socket) => {
  const userId = socket.data.userId as number;
  socket.join(`user:${userId}`);

  socket.on('message:send', (raw: unknown, ack?: (res: unknown) => void) => {
    const payload = raw as { matchId?: number; body?: string };
    const matchId = Number(payload?.matchId);
    const body = String(payload?.body ?? '').trim();
    if (!matchId || !body) {
      ack?.({ error: 'Invalid message' });
      return;
    }
    const match = getMatchForUser(matchId, userId);
    if (!match) {
      ack?.({ error: 'Match not found' });
      return;
    }
    const result = db
      .prepare('INSERT INTO messages (match_id, sender_id, body) VALUES (?, ?, ?)')
      .run(matchId, userId, body);
    const message = db
      .prepare('SELECT * FROM messages WHERE id = ?')
      .get(result.lastInsertRowid) as MessageRow;

    const dto = {
      id: message.id,
      matchId: message.match_id,
      senderId: message.sender_id,
      body: message.body,
      createdAt: message.created_at,
    };

    io.to(`user:${match.user_a}`).to(`user:${match.user_b}`).emit('message:new', dto);
    ack?.({ message: dto });
  });
});

httpServer.listen(config.port, () => {
  console.log(`Server listening on http://localhost:${config.port}`);
});
