# DevLog — WebDev Project 2

A responsive blog web app with database integration, authentication, validated post creation, and PWA support. Built for the Westcliff WebDev Project 2 requirements.

**Stack:** JavaScript ES6 · Express · MongoDB + Mongoose · EJS · SASS · Bootstrap 4 · jQuery/Ajax · Vue 2 · express-session (Session & Cookies) · bcryptjs · express-validator · Jest + Supertest · PWA (manifest + service worker)

---

## Requirements coverage

| # | Requirement | Where |
|---|-------------|-------|
| 1 | JavaScript ES6 | throughout (arrow fns, `const`/`let`, destructuring, modules) |
| 2 | Express, MongoDB, Mongoose | `app.js`, `config/db.js`, `models/` |
| 3 | SASS | `public/scss/style.scss` → compiled to `public/css/style.css` |
| 4 | Secured with SSL | session cookie `secure:true` when `NODE_ENV=production`; deploy over HTTPS |
| 5 | Vue components/methods/events/lifecycle hooks | `public/js/feed.js` (live filterable feed on the home page) |
| 6 | Signup / Login / Logout + Auth & Authorization | `routes/auth.js`, `middleware/auth.js` (`requireLogin`, `requireOwnership`) |
| 7 | Session & Cookies | `express-session` + `connect-mongo` store in `app.js` |
| 8 | Unit testing | `tests/` (Jest + Supertest) |
| 9 | PWA | `public/manifest.json`, `public/service-worker.js`, registered in `partials/scripts.ejs` |
| 10 | Push to GitHub | see "Push to GitHub" below |
| — | Blog + DB integration | `models/Post.js`, `routes/posts.js` (full CRUD) |
| — | User form with validation | signup, login, and new/edit post forms (server-side `express-validator` + HTML5) |
| — | Responsive / mobile | Bootstrap 4 grid + SCSS media queries; PWA installable |

## Features

- Public home page with a **Vue-powered, category-filterable post feed** (loads via jQuery Ajax from `/api/posts`).
- Sign up, log in, log out. Passwords hashed with **bcrypt**.
- Logged-in users can **create, edit, and delete** their own posts (ownership-enforced authorization).
- Server-side validation with friendly error messages on every form.
- Flash messages, 404 page, mobile-responsive layout, installable PWA with offline caching.

## Getting started

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# edit .env — set MONGO_URI and a long random SESSION_SECRET

# 3. Make sure MongoDB is running locally (or point MONGO_URI at Atlas)

# 4. Build the SASS (or use the watcher while developing)
npm run sass:build      # one-off
npm run sass:watch      # rebuild on change

# 5. Start the server
npm start
# open http://localhost:3000
```

## Tests

```bash
npm test
```

`tests/smoke.test.js` runs with no database (mocked models) and verifies routing, validation, authorization, the JSON API, and 404 handling. `tests/auth.test.js` and `tests/model.test.js` use an in-memory MongoDB (downloaded automatically on first run) to test the real signup/login flow and password hashing.

## SSL note

The app sets `cookie.secure = true` when `NODE_ENV=production`, so session cookies are only sent over HTTPS in production. On a host like Render/Heroku/Railway, TLS is terminated for you and the app is served over `https://` automatically. For local HTTPS, run behind a reverse proxy or use a self-signed cert.

## Push to GitHub

```bash
git init
git add .
git commit -m "WebDev Project 2: DevLog blog"
git branch -M main
git remote add origin https://github.com/<your-username>/<repo>.git
git push -u origin main
```

Then submit the repo URL in the Module 4 dropbox.

## Project structure

```
project2/
├── app.js                  # Express entry point
├── config/db.js            # Mongoose connection
├── models/                 # User, Post schemas
├── middleware/auth.js      # requireLogin, requireOwnership
├── routes/                 # index, auth, posts, api
├── views/                  # EJS templates (+ partials)
├── public/
│   ├── scss/style.scss     # SASS source
│   ├── css/style.css       # compiled output
│   ├── js/feed.js          # Vue feed component
│   ├── icons/              # PWA icons
│   ├── manifest.json       # PWA manifest
│   └── service-worker.js   # PWA service worker
└── tests/                  # Jest tests
```
