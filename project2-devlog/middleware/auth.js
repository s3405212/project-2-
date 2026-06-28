// middleware/auth.js — Authorization guards
const requireLogin = (req, res, next) => {
  if (!req.session.user) {
    req.flash('error', 'Please log in to continue.');
    return res.redirect('/login');
  }
  next();
};

// Only the author may edit/delete their own post
const requireOwnership = (Post) => async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).render('404', { title: 'Not Found' });
    if (post.author.toString() !== req.session.user.id) {
      req.flash('error', 'You are not authorized to do that.');
      return res.redirect('/posts');
    }
    req.post = post;
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = { requireLogin, requireOwnership };
