// routes/api.js — JSON endpoint consumed by the Vue component (Ajax)
const express = require('express');
const router = express.Router();
const Post = require('../models/Post');

router.get('/posts', async (req, res, next) => {
  try {
    const { category } = req.query;
    const filter = category && category !== 'All' ? { category } : {};
    const posts = await Post.find(filter).sort({ createdAt: -1 }).lean();
    res.json(posts);
  } catch (err) {
    next(err);
  }
});

router.get('/categories', async (req, res, next) => {
  try {
    const categories = await Post.distinct('category');
    res.json(['All', ...categories]);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
