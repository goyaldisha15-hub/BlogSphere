# BlogSphere – Social Blogging Platform

A full-stack MERN app where people write posts, follow authors and talk about ideas through nested comments and likes. Authors get **live notifications** the moment someone likes or comments on their post.

**Live demo:** https://blog-sphere-tan.vercel.app
**API:** https://blogsphere-mdxs.onrender.com/api/posts

> The API runs on a free Render instance, so the first request after a quiet period can take up to a minute while the server wakes up.

## Screenshots

The home and notifications screenshots are from the live deployment. The rest were taken from a local run with the demo data.

| Home with trending and tags | Filtering by a tag |
|---|---|
| ![Home](docs/screenshots/01-home.png) | ![Tag filter](docs/screenshots/02-tag-filter-cricket.png) |

| Post page | Nested comments |
|---|---|
| ![Post](docs/screenshots/03-post-detail.png) | ![Comments](docs/screenshots/04-nested-comments.png) |

| Login | Personalised feed |
|---|---|
| ![Login](docs/screenshots/05-login.png) | ![Feed](docs/screenshots/06-personal-feed.png) |

| Bookmarks | Author dashboard |
|---|---|
| ![Bookmarks](docs/screenshots/07-bookmarks.png) | ![Dashboard](docs/screenshots/08-author-dashboard.png) |

| Post editor | Notifications |
|---|---|
| ![Editor](docs/screenshots/09-post-editor.png) | ![Notifications](docs/screenshots/10-notifications.png) |

| Admin panel | Mobile |
|---|---|
| ![Admin](docs/screenshots/11-admin-panel.png) | <img src="docs/screenshots/12-mobile-home.png" width="260" alt="Mobile home"> |


---

## Features

- **Auth:** registration and login with bcrypt password hashing and JWT access and refresh tokens (refresh tokens rotate, and the client refreshes automatically).
- **Roles:** Reader, Author and Admin, enforced on both the API and the React routes.
- **Posts:** create, read, update and delete, with draft and published states, tags, cover image, reading time and view counter.
- **Discovery:** text search on title and content, tag filter, sorting (latest, most liked, oldest) and pagination. Filters live in the URL so they can be shared.
- **Social:** follow authors, personalised feed, nested comments, likes and bookmarks.
- **Live notifications:** Socket.io pushes likes and comments to the author instantly, and a notification centre keeps the history.
- **Dashboards:** author dashboard (stats, top tags, publish, unpublish, delete) and admin panel (platform stats, 7-day chart, role management).
- **UI:** dark-first design with a light mode, skeleton loaders, toasts, empty states, reading progress bar and a responsive layout.

## Tech stack

| Layer | Tools |
|---|---|
| Backend | Node.js, Express, Mongoose, dotenv, bcrypt, jsonwebtoken, cors, socket.io |
| Database | MongoDB (local or Atlas) |
| Frontend | React 18, React Router, Fetch API, Context API, socket.io-client, Vite |
| Testing | Postman collection with 54 requests and tests |
| Hosting | Vercel (frontend), Render (backend), MongoDB Atlas (database) |

## User roles

| Role | Can do |
|---|---|
| Reader | Browse, search, like, comment, follow, bookmark |
| Author | Everything a Reader can, plus write and manage their own posts and see their dashboard |
| Admin | Everything above, plus manage users and roles and view platform statistics |

## Project structure

```
BlogSphere/
├── server/
│   ├── config/         # database connection
│   ├── controllers/    # auth, post, comment, user, notification logic
│   ├── middleware/     # protect, authorize, central error handler
│   ├── models/         # User, Post, Comment, Follow, Bookmark, Notification
│   ├── routes/         # auth, posts, comments, users, notifications, admin
│   ├── utils/          # tokens, notify (socket + DB), AppError, asyncHandler
│   ├── public/covers/  # topic-matched SVG cover images for demo data
│   ├── seed.js         # demo data
│   └── server.js
├── docs/screenshots/   # images used in this README
├── client/
│   └── src/
│       ├── components/ # Navbar, PostCard, CommentItem, ProtectedRoute, ...
│       ├── context/    # Auth, Notification, Theme, Toast
│       ├── pages/      # Home, PostDetail, PostEditor, Feed, Dashboard, Admin, ...
│       └── api.js
└── postman/
    └── BlogSphere.postman_collection.json
```

## Database design

Collections: **User, Post, Comment, Follow, Notification** (plus **Bookmark**).

- `Post.author` references `User`.
- `Comment` references `Post` and `User`, and has a `parent` field that makes replies nested.
- `Follow` stores follower and following, with a unique compound index.
- `Bookmark` stores user and post, with a unique compound index.
- `Notification` stores recipient, sender, type, post and read state.

**Indexes:** text index on `Post` (title and content), tag and author indexes, unique indexes on `Follow` and `Bookmark`.
**Aggregations:** trending posts, popular tags, author stats, admin stats, most-liked sorting and comment counts.

## Getting started

### Prerequisites
- Node.js (LTS)
- MongoDB running locally, or a MongoDB Atlas connection string

### 1. Backend
```bash
cd server
npm install
cp .env.example .env        # Windows: copy .env.example .env
npm run seed                # optional: demo data
npm run dev                 # http://localhost:5000
```

### 2. Frontend
```bash
cd client
npm install
cp .env.example .env        # Windows: copy .env.example .env
npm run dev                 # http://localhost:5173
```

### Environment variables

**`server/.env`**

| Variable | Example | Purpose |
|---|---|---|
| `PORT` | `5000` | Server port |
| `MONGO_URI` | `mongodb://localhost:27017/blogsphere` | Database connection |
| `JWT_ACCESS_SECRET` | long random text | Signs access tokens |
| `JWT_REFRESH_SECRET` | different long random text | Signs refresh tokens |
| `ACCESS_EXPIRES` | `15m` | Access token lifetime |
| `REFRESH_EXPIRES` | `7d` | Refresh token lifetime |
| `CLIENT_URL` | `http://localhost:5173` | Allowed origin for CORS and Socket.io (no trailing slash) |
| `SERVER_URL` | `http://localhost:5000` | Public URL of the API, used for demo cover image links |

**`client/.env`**

| Variable | Example | Purpose |
|---|---|---|
| `VITE_API_URL` | `http://localhost:5000` | Backend URL, baked in at build time |

`.env` files are in `.gitignore` and are never committed. Only the `.env.example` files are.

## Demo data

```bash
cd server
npm run seed            # clears the database, then inserts demo data
npm run seed:destroy    # clears the database only
```

The seed creates 10 users, 24 published posts, 2 drafts, comments, follows, bookmarks and notifications. Posts cover a mix of topics: cricket, tech and security, finance, health, books, careers, travel, food, fitness, photography, design and lifestyle. Many are based on real events from late November 2026 and list their sources at the end of the post. They will become dated over time, so replace them whenever you like.

The seed refuses to run when `NODE_ENV=production`, so it cannot wipe a live database by accident.

### Demo accounts

Password for all accounts: `demo123`

| Role | Email |
|---|---|
| Admin | admin@blogsphere.com |
| Author | priya@demo.com, rahul@demo.com, ananya@demo.com, meera@demo.com, arjun@demo.com, kabir@demo.com, vikram@demo.com |
| Reader | sam@demo.com, neha@demo.com |

## API overview

```
Auth
POST   /api/auth/register | login | refresh | logout
GET    /api/auth/me          PUT /api/auth/me       PUT /api/auth/password

Posts
GET    /api/posts?q=&tag=&sort=&page=&limit=
GET    /api/posts/trending | tags | feed | bookmarks | mine | stats/me
GET    /api/posts/:id        GET /api/posts/:id/related
POST   /api/posts           PUT/DELETE /api/posts/:id
POST   /api/posts/:id/like | bookmark

Comments
GET    /api/posts/:postId/comments
POST   /api/posts/:postId/comments
DELETE /api/comments/:id

Users and follow
GET    /api/users/:id       POST /api/users/:id/follow

Notifications
GET    /api/notifications
PATCH  /api/notifications/read-all | :id/read

Admin
GET    /api/admin/users | stats
PATCH  /api/admin/users/:id/role
```

Errors are handled in one place (`middleware/errorHandler.js`) and return proper status codes: 400 validation, 401 unauthenticated, 403 forbidden, 404 not found and 409 duplicate.

## Testing with Postman

1. Import `postman/BlogSphere.postman_collection.json`.
2. Set the collection variable `baseUrl` to `http://localhost:5000` (or your live API URL).
3. Run the demo seed first, because the admin requests need the seeded admin account.
4. Right-click the collection and choose **Run collection**.

The collection has 54 requests in 7 folders (Auth, Posts, Comments, Users and Feed, Notifications, Admin, Cleanup). Each request has tests, and tokens and IDs are saved automatically between requests.

## Deployment

| Part | Service | Key settings |
|---|---|---|
| Database | MongoDB Atlas | Create a database user and allow network access |
| Backend | Render (Web Service) | Root directory `server`, build `npm install`, start `npm start`, add all `server/.env` variables |
| Frontend | Vercel | Root directory `client`, framework Vite, set `VITE_API_URL` to the Render URL, then redeploy |

Things to remember:
- `CLIENT_URL` on Render must exactly match the Vercel URL, with `https` and no trailing slash. Otherwise the browser blocks requests with a CORS error and live notifications stop working.
- `VITE_API_URL` is baked in at build time, so redeploy the frontend after changing it.
- `client/vercel.json` and `client/public/_redirects` make page refreshes work on React Router routes.
- Set `SERVER_URL` to the live API URL before seeding, so cover images point to the right place.

## Requirements checklist

| Requirement | Where |
|---|---|
| MVC folder structure | `server/{models,controllers,routes,middleware,config}` |
| `.env`, never committed | `server/.env`, listed in `.gitignore` |
| bcrypt hashing, JWT access and refresh tokens | `models/User.js`, `controllers/authController.js`, `utils/tokens.js` |
| Protected route | `protect` in `middleware/auth.js` |
| Role-based (RBAC) route | `authorize('author', 'admin')` and `/api/admin/*` |
| Mongoose validation and relationships | Post to User, Comment to Post, User and Comment, Follow, Bookmark, Notification |
| Aggregation pipeline and index | trending, tags, stats, popular sort, text index, unique indexes |
| Central error handling | `middleware/errorHandler.js` |
| Postman collection | `postman/BlogSphere.postman_collection.json` |
| React routing, controlled forms, Context API, protected pages | `App.jsx`, form pages, Auth, Notification, Theme and Toast contexts, `ProtectedRoute` |

---

Built by Disha Goyal 🫶
