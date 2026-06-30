# Spark — A Badoo-like Dating Web App

A full-stack dating web application inspired by Badoo. Create a profile, swipe
through people nearby, match when the interest is mutual, and chat in real time.

## Features

- **Authentication** — email/password sign up & login with JWT.
- **Profiles** — name, age (from birth date), gender, preference, city, bio, photo.
- **Discover / Swipe** — Badoo-style card deck with like (❤) / nope (✕) actions.
- **Matching** — a match is created when two users like each other.
- **Real-time chat** — message your matches instantly over Socket.IO.

## Tech stack

| Layer    | Tech                                            |
| -------- | ----------------------------------------------- |
| Frontend | React 18, TypeScript, Vite, React Router        |
| Backend  | Node.js, Express, TypeScript, Socket.IO         |
| Database | SQLite (via `better-sqlite3`)                   |
| Auth     | JWT (`jsonwebtoken`), `bcryptjs` password hashes|

## Project structure

```
dating-app/
├── server/      # Express + Socket.IO API, SQLite database
└── client/      # React (Vite) single-page app
```

## Getting started

### 1. Install dependencies

```bash
npm run install:all
```

### 2. Configure the backend

```bash
cp server/.env.example server/.env
# edit server/.env and set a strong JWT_SECRET
```

### 3. (Optional) Seed demo users

Adds a handful of demo profiles so the Discover deck isn't empty.
All demo accounts use the password `password123`.

```bash
npm run seed
```

### 4. Run in development

Runs the API on `http://localhost:4000` and the client on `http://localhost:5173`
(the Vite dev server proxies `/api` and websocket traffic to the backend).

```bash
npm run dev
```

Then open http://localhost:5173.

> You can also run each side separately with `npm run dev:server` and
> `npm run dev:client`.

## Production build

```bash
npm run build      # builds server (tsc) and client (vite)
npm start --prefix server
```

## API overview

| Method | Endpoint                     | Description                       |
| ------ | ---------------------------- | --------------------------------- |
| POST   | `/api/auth/register`         | Create account, returns JWT       |
| POST   | `/api/auth/login`            | Login, returns JWT                |
| GET    | `/api/users/me`              | Current user profile              |
| PATCH  | `/api/users/me`              | Update profile                    |
| GET    | `/api/users/discover`        | Candidate profiles to swipe       |
| POST   | `/api/swipes`                | Record a like/nope; returns match |
| GET    | `/api/matches`               | List matches                      |
| GET    | `/api/matches/:id/messages`  | Message history for a match       |

Real-time chat uses Socket.IO events `message:send` (client → server) and
`message:new` (server → clients).

## Notes & disclaimers

This is a demo/learning project. Before any real-world use you would want to add:
photo uploads (instead of URLs), rate limiting, input sanitization/moderation,
HTTPS, refresh tokens, and proper geolocation. Do not use it as-is in production.
