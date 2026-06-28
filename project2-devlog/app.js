// app.js — Express entry point (JavaScript ES6)
require('dotenv').config();
const express = require('express');
const path = require('path');
const session = require('express-session');
const MongoStore = require('connect-mongo').default || require('connect-mongo');
const mongoose = require('mongoose');
const flash = require('connect-flash');

const { connectDB } = require('./config/db');
const indexRoutes = require('./routes/index');
const authRoutes = require('./routes/auth');
const postRoutes = require('./routes/posts');
const apiRoutes = require('./routes/api');

const app = express();

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Body parsing (ES6 destructuring elsewhere)
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Static assets (compiled CSS, client JS, PWA manifest + service worker)
app.use(express.static(path.join(__dirname, 'public')));

// Session & Cookies — backed by MongoDB
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/project2_blog';
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'change-this-secret',
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: MONGO_URI }),
    cookie: {
      maxAge: 1000 * 60 * 60 * 24, // 1 day
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production', // SSL/HTTPS only in prod
    },
  })
);

app.use(flash());

// Expose user + flash to all views
app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  res.locals.success = req.flash('success');
  res.locals.error = req.flash('error');
  next();
});

// Routes
app.use('/', indexRoutes);
app.use('/', authRoutes);
app.use('/posts', postRoutes);
app.use('/api', apiRoutes);

// 404
app.use((req, res) => {
  res.status(404).render('404', { title: 'Not Found' });
});

const PORT = process.env.PORT || 3000;

// Only listen when run directly (so tests can import the app)
if (require.main === module) {
  connectDB(MONGO_URI).then(() => {
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  });
}

module.exports = app;
