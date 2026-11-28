# BlogSphere – Social Blogging Platform (MERN)

Users write posts, follow authors and interact through nested comments and likes.
Authors get **live notifications** (Socket.io) when someone likes or comments.

## Run it
```bash
# 1. backend (MongoDB must be running)
cd server
npm install
cp .env.example .env        # change the JWT secrets (Windows: copy .env.example .env)
npm run dev                 # http://localhost:5000

# 2. frontend
cd ../client
npm install
cp .env.example .env
npm run dev                 # http://localhost:5173
```
Easiest way to get started: run `npm run seed` (see below) and log in with the demo accounts.
To make your own admin instead: register normally, then in mongosh:
`db.users.updateOne({ email: "you@x.com" }, { $set: { role: "admin" } })`

## Demo data (seed)
Fills the database with sample users, posts, comments, likes, follows, bookmarks and notifications:
```bash
cd server
npm run seed            # WARNING: clears the whole database first, then inserts demo data
npm run seed:destroy    # clears the database only
```
All demo accounts use the password `demo123`:

| Role   | Email |
|--------|-------|
| Admin  | admin@blogsphere.com |
| Author | priya@demo.com (tech), rahul@demo.com (tech), ananya@demo.com (design), meera@demo.com (travel/food), arjun@demo.com (fitness/finance), kabir@demo.com (books/photography/lifestyle), vikram@demo.com (cricket) |
| Reader | sam@demo.com, neha@demo.com |

Cover images are topic-matched SVG files in `server/public/covers/`, served by the API at `/covers/...` (set `SERVER_URL` in `server/.env` to your server's URL; no internet needed).
The demo posts are a mix of topics: cricket, tech and security, finance, health, books, careers, travel, food, fitness, photography, design and lifestyle.
Many of them are based on real events from late November 2026 (for example the India vs New Zealand Tests, the Booker Prize, Delhi-NCR air quality, the Optimizely hack and India's tech hiring report). Each news post lists its sources at the end. These are demo posts and will become dated over time, so replace them with fresh stories whenever you like.

## Features
- Register / login with bcrypt + JWT access & refresh tokens (auto-refresh on the client)
- Roles: **Reader**, **Author**, **Admin** (RBAC on API and on React routes)
- Posts: draft/published, tags, cover image URL, reading time, view counter
- Search (MongoDB text index), tag filter, sorting (latest / most liked / oldest), pagination, shareable URL filters
- Nested comments, likes, follow system, personalised feed
- **Bookmarks** (save for later), related posts, share link
- Live notifications with Socket.io + notification centre
- Author dashboard (stats, top tags, publish/unpublish/delete) and Admin panel (platform stats, 7-day chart, role management)
- Profile editing and change password
- UI: flat, dark-first design (light mode available) with one accent colour, line icons, featured story, split-screen auth pages with password strength meter, floating like/save/share bar on posts, skeleton loaders, toasts, empty states, reading progress bar and a fully responsive layout

## Requirements checklist
| Requirement | Where |
|---|---|
| MVC folder structure | `server/{models,controllers,routes,middleware,config,utils}` |
| `.env`, never committed | `server/.env` (+ `.env.example`), in `.gitignore` |
| bcrypt + JWT access & refresh | `models/User.js`, `controllers/authController.js`, `utils/tokens.js` |
| Protected route | `protect` in `middleware/auth.js` |
| RBAC route | `authorize('author','admin')` / `authorize('admin')` |
| Mongoose validation + relationships | Post→User, Comment→Post/User/Comment, Follow, Bookmark, Notification |
| Aggregation pipeline | trending, tags, author stats, admin stats, popular sort, comment counts |
| Index | text index (Post), unique compound indexes (Follow, Bookmark), tag/author indexes |
| Central error handler | `middleware/errorHandler.js` |
| Postman collection | `postman/BlogSphere.postman_collection.json` |
| React routing / controlled forms / Context API / protected pages | `App.jsx`, forms, `Auth/Notification/Theme/Toast` contexts, `ProtectedRoute` |

## API summary
```
POST   /api/auth/register | login | refresh | logout   GET/PUT /api/auth/me   PUT /api/auth/password
GET    /api/posts?q=&tag=&sort=&page=&limit=
GET    /api/posts/trending | tags | feed | bookmarks | mine | stats/me | :id | :id/related
POST   /api/posts   PUT/DELETE /api/posts/:id   POST /api/posts/:id/like | bookmark
GET/POST /api/posts/:postId/comments            DELETE /api/comments/:id
GET    /api/users/:id    POST /api/users/:id/follow
GET    /api/notifications   PATCH /api/notifications/read-all | :id/read
GET    /api/admin/users | stats    PATCH /api/admin/users/:id/role
```
