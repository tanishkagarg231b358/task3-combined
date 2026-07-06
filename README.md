# Tasks CRUD API — with JWT Auth

A RESTful API for managing tasks, with full bcrypt password hashing, JWT-based authentication, and per-user data isolation. Built with Express, Mongoose, and MongoDB.

## What's new in v2 (auth)

- `POST /api/auth/signup` — creates an account, hashes password with bcrypt, issues a JWT in an httpOnly cookie
- `POST /api/auth/login` — verifies credentials, issues a fresh JWT
- `POST /api/auth/logout` — clears the auth cookie
- `GET /api/auth/me` — returns the current user (requires auth)
- All `/api/tasks` endpoints now require a valid JWT and are scoped to the authenticated user — no task cross-contamination between accounts
- `requireAuth` middleware verifies the JWT from the httpOnly cookie (or `Authorization: Bearer` header for Postman/mobile)

## Quick start

```bash
npm install
cp .env.example .env   # fill in MONGODB_URI and JWT_SECRET
npm run dev
```

Generate a secure `JWT_SECRET`:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

## Environment variables

| Variable | Description |
|---|---|
| `PORT` | Server port (default `5000`) |
| `NODE_ENV` | `development` or `production` |
| `MONGODB_URI` | MongoDB connection string |
| `CORS_ORIGIN` | Exact frontend origin — **never `*` when using cookies** |
| `JWT_SECRET` | Long random string — keep secret, never commit |
| `JWT_EXPIRES_IN` | Token lifetime (default `15m`) |

## Auth API

| Method | Endpoint | Auth required | Description |
|---|---|---|---|
| POST | `/api/auth/signup` | No | Create account + receive JWT cookie |
| POST | `/api/auth/login` | No | Verify credentials + receive JWT cookie |
| POST | `/api/auth/logout` | No | Clear JWT cookie |
| GET | `/api/auth/me` | Yes | Get current user |
| GET | `/api/tasks` | Yes | List own tasks |
| POST | `/api/tasks` | Yes | Create task |
| GET | `/api/tasks/:id` | Yes | Get own task |
| PATCH | `/api/tasks/:id` | Yes | Update own task |
| DELETE | `/api/tasks/:id` | Yes | Delete own task |

## Using with Postman (no browser cookies)

The auth middleware also accepts an `Authorization: Bearer <token>` header. To get a token for Postman testing:

1. `POST /api/auth/login` — the response doesn't contain the token directly (it's in the cookie), but you can grab the `Set-Cookie` header value and send it manually, **or** use Postman's cookie jar feature.

## Security

See [SECURITY.md](../security-notes.md) for full notes on token storage decisions, CSRF mitigation, password hashing, and common pitfalls.
