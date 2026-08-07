const { Router } = require('express');
const Issue = require('../models/issue');
const Comment = require('../models/comment');
const { validateCreateComment } = require('../validation/comments');

const router = Router();

router.post('/:id/comments', (req, res) => {
  const issue = Issue.findById(req.params.id);
  if (!issue) {
    return res.status(404).json({ error: `Issue '${req.params.id}' not found` });
  }

  const validation = validateCreateComment(req.body);
  if (!validation.valid) {
    return res.status(422).json({ error: validation.message });
  }

  const comment = Comment.create(req.params.id, req.body.body.trim());
  res.status(201).json(comment);
});

router.get('/:id/comments', (req, res) => {
  const issue = Issue.findById(req.params.id);
  if (!issue) {
    return res.status(404).json({ error: `Issue '${req.params.id}' not found` });
  }

  const comments = Comment.findByIssueId(req.params.id);
  res.json(comments);
});

module.exports = router;
