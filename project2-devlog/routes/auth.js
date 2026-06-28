// routes/auth.js — signup, login, logout with Authentication
const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const User = require('../models/User');

// --- Signup ---
router.get('/signup', (req, res) => {
  res.render('auth/signup', { title: 'Sign Up', errors: [], data: {} });
});

router.post(
  '/signup',
  [
    body('username').trim().isLength({ min: 3 }).withMessage('Username must be at least 3 characters.'),
    body('email').trim().isEmail().withMessage('A valid email is required.'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters.'),
    body('confirm').custom((value, { req }) => {
      if (value !== req.body.password) throw new Error('Passwords do not match.');
      return true;
    }),
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    const { username, email, password } = req.body;
    if (!errors.isEmpty()) {
      return res.status(400).render('auth/signup', {
        title: 'Sign Up',
        errors: errors.array(),
        data: { username, email },
      });
    }
    try {
      const exists = await User.findOne({ $or: [{ email }, { username }] });
      if (exists) {
        return res.status(400).render('auth/signup', {
          title: 'Sign Up',
          errors: [{ msg: 'Username or email already in use.' }],
          data: { username, email },
        });
      }
      const user = await User.create({ username, email, password });
      req.session.user = { id: user._id.toString(), username: user.username };
      req.flash('success', 'Welcome! Your account was created.');
      res.redirect('/posts');
    } catch (err) {
      next(err);
    }
  }
);

// --- Login ---
router.get('/login', (req, res) => {
  res.render('auth/login', { title: 'Log In', errors: [], data: {} });
});

router.post(
  '/login',
  [
    body('email').trim().isEmail().withMessage('A valid email is required.'),
    body('password').notEmpty().withMessage('Password is required.'),
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    const { email, password } = req.body;
    if (!errors.isEmpty()) {
      return res.status(400).render('auth/login', {
        title: 'Log In',
        errors: errors.array(),
        data: { email },
      });
    }
    try {
      const user = await User.findOne({ email });
      if (!user || !(await user.comparePassword(password))) {
        return res.status(401).render('auth/login', {
          title: 'Log In',
          errors: [{ msg: 'Invalid email or password.' }],
          data: { email },
        });
      }
      req.session.user = { id: user._id.toString(), username: user.username };
      req.flash('success', `Welcome back, ${user.username}!`);
      res.redirect('/posts');
    } catch (err) {
      next(err);
    }
  }
);

// --- Logout ---
router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.redirect('/');
  });
});

module.exports = router;
