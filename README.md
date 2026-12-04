# MusicBox – Spotify Clone (MERN)

Listeners search songs, build playlists, like tracks and get **mood-based collections**. Admins manage the track catalogue.
The whole UI changes colour with the mood of the song that is playing (animated aurora background, spinning vinyl, live equalizer).

## Tech
- **Backend:** Express, Mongoose, dotenv, bcrypt, jsonwebtoken, cors (MVC structure)
- **Frontend:** React (Vite), react-router-dom, Fetch API, Context API, plain animated CSS

## Run it
```bash
# 1. Backend
cd server
npm install
cp .env.example .env        # then change the two JWT secrets
npm run seed                # demo users, 12 tracks, play history for the weekly chart
npm run dev                 # http://localhost:5000

# 2. Frontend (new terminal)
cd client
npm install
npm run dev                 # http://localhost:5173  (proxies /api to :5000)
```
MongoDB must be running locally, or put an Atlas URL in `MONGO_URI`.

**Demo logins**
| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@musicbox.dev | Admin@123 |
| Listener | listener@musicbox.dev | Listen@123 |

## Environment variables (`server/.env`, never committed)
`PORT`, `MONGO_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `CLIENT_URL`, `NODE_ENV`

## Folder structure
```
server/  config/ models/ controllers/ routes/ middleware/ utils/  server.js  seed.js
client/src/  components/ context/ pages/  api.js  hooks.js  index.css
postman/MusicBox.postman_collection.json
```

## Where each requirement lives
| Requirement | File |
| --- | --- |
| Register / login, bcrypt | `controllers/authController.js`, `models/User.js` |
| JWT access (15m) + refresh (7d, rotated, stored hashed) | `utils/tokens.js`, `authController.refresh` |
| Protected route | `middleware/auth.js → protect` (used on every route except register/login/refresh) |
| RBAC (listener / admin) | `middleware/auth.js → authorize('admin')` on track create/update/delete and `/api/admin/stats` |
| Schemas, validation, relationships | `models/*` (User→likedTracks, Track→addedBy, Playlist→owner/tracks, PlayHistory→user/track) |
| Indexes | Track `{mood, genre}` and unique `{title, artist}`; PlayHistory `{user, playedAt}` and `{playedAt, track}`; Playlist unique `{owner, name}` |
| Aggregation pipelines | Top 10 this week, mood playlists, recently played, admin genre stats (`trackController`, `libraryController`) |
| Central error handling | `middleware/errorHandler.js` (400 validation/cast, 401 auth, 403, 404, 409 duplicates, 500) |
| React routing, controlled forms, Context, protected pages | `App.jsx`, `pages/*`, `context/*`, `components/ProtectedRoute.jsx` |

## API summary
| Method | Endpoint | Access |
| --- | --- | --- |
| POST | /api/auth/register, /login, /refresh | public |
| POST | /api/auth/logout · GET /api/auth/me | logged in |
| GET | /api/tracks?search=&genre=&mood=&page=&limit= | logged in |
| GET | /api/tracks/meta · /top · /mood-playlists · /:id | logged in |
| POST/PUT/DELETE | /api/tracks · /api/tracks/:id | **admin** |
| GET/POST | /api/library/likes · /likes/:trackId (toggle) | logged in |
| GET/POST | /api/library/recent · /recent/:trackId | logged in |
| GET/POST | /api/playlists · GET/PUT/DELETE /api/playlists/:id | owner |
| POST/DELETE | /api/playlists/:id/tracks · /:id/tracks/:trackId | owner |
| GET | /api/admin/stats | **admin** |

Import `postman/MusicBox.postman_collection.json` into Postman. Log in first; tokens are saved to collection variables automatically. Set `trackId` / `playlistId` from earlier responses.

## Notes for your viva
- Tokens are kept in `localStorage` for simplicity; in production an httpOnly cookie is safer against XSS.
- Public sign-up can only create `listener` accounts; the admin is created by the seed script.
- Seed audio uses free SoundHelix demo MP3s. Replace the URLs from the Admin page with your own.
- Unique twist: mood playlists are built by filtering/grouping tracks by `mood`; "Top 10 this week" aggregates `PlayHistory` of the last 7 days.
