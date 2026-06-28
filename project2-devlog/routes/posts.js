// routes/posts.js — CRUD for blog posts (protected)
const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Post = require('../models/Post');
const { requireLogin, requireOwnership } = require('../middleware/auth');

// List all posts
router.get('/', async (req, res, next) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 }).lean();
    res.render('posts/list', { title: 'All Posts', posts });
  } catch (err) {
    next(err);
  }
});

// New post form
router.get('/new', requireLogin, (req, res) => {
  res.render('posts/new', { title: 'New Post', errors: [], data: {} });
});

// Create post (with validation)
router.post(
  '/',
  requireLogin,
  [
    body('title').trim().isLength({ min: 3, max: 120 }).withMessage('Title must be 3–120 characters.'),
    body('body').trim().isLength({ min: 10 }).withMessage('Body must be at least 10 characters.'),
    body('category').trim().notEmpty().withMessage('Category is required.'),
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    const { title, body: postBody, category } = req.body;
    if (!errors.isEmpty()) {
      return res.status(400).render('posts/new', {
        title: 'New Post',
        errors: errors.array(),
        data: { title, body: postBody, category },
      });
    }
    try {
      await Post.create({
        title,
        body: postBody,
        category,
        author: req.session.user.id,
        authorName: req.session.user.username,
      });
      req.flash('success', 'Post published.');
      res.redirect('/posts');
    } catch (err) {
      next(err);
    }
  }
);

// Show single post
router.get('/:id', async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id).lean();
    if (!post) return res.status(404).render('404', { title: 'Not Found' });
    res.render('posts/show', { title: post.title, post });
  } catch (err) {
    next(err);
  }
});

// Edit form (owner only)
router.get('/:id/edit', requireLogin, requireOwnership(Post), (req, res) => {
  res.render('posts/edit', { title: 'Edit Post', post: req.post, errors: [] });
});

// Update (owner only)
router.post(
  '/:id',
  requireLogin,
  requireOwnership(Post),
  [
    body('title').trim().isLength({ min: 3, max: 120 }).withMessage('Title must be 3–120 characters.'),
    body('body').trim().isLength({ min: 10 }).withMessage('Body must be at least 10 characters.'),
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render('posts/edit', {
        title: 'Edit Post',
        post: { ...req.post.toObject(), ...req.body },
        errors: errors.array(),
      });
    }
    try {
      const { title, body: postBody, category } = req.body;
      Object.assign(req.post, { title, body: postBody, category });
      await req.post.save();
      req.flash('success', 'Post updated.');
      res.redirect(`/posts/${req.post._id}`);
    } catch (err) {
      next(err);
    }
  }
);

// Delete (owner only)
router.post('/:id/delete', requireLogin, requireOwnership(Post), async (req, res, next) => {
  try {
    await req.post.deleteOne();
    req.flash('success', 'Post deleted.');
    res.redirect('/posts');
  } catch (err) {
    next(err);
  }
});

module.exports = router;
