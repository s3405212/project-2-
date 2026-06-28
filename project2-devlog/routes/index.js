// routes/index.js
const express = require('express');
const router = express.Router();
const Post = require('../models/Post');

router.get('/', async (req, res, next) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 }).limit(6).lean();
    res.render('index', { title: 'Home', posts });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
