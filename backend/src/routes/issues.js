const { Router } = require('express');
const Issue = require('../models/issue');
const { validateCreateIssue, validateStatusUpdate, validateStatusFilter } = require('../validation/issues');

const router = Router();

router.post('/', (req, res) => {
  const validation = validateCreateIssue(req.body);
  if (!validation.valid) {
    return res.status(422).json({ error: validation.message });
  }

  const issue = Issue.create(req.body.title.trim(), req.body.description || '');
  res.status(201).json(issue);
});

router.get('/', (req, res) => {
  const { status } = req.query;

  if (status) {
    const validation = validateStatusFilter(status);
    if (!validation.valid) {
      return res.status(422).json({ error: validation.message });
    }
  }

  const issues = Issue.findAll(status || null);
  res.json(issues);
});

router.get('/:id', (req, res) => {
  const issue = Issue.findById(req.params.id);
  if (!issue) {
    return res.status(404).json({ error: `Issue '${req.params.id}' not found` });
  }
  res.json(issue);
});

router.patch('/:id/status', (req, res) => {
  const validation = validateStatusUpdate(req.body);
  if (!validation.valid) {
    return res.status(422).json({ error: validation.message });
  }

  const result = Issue.updateStatus(req.params.id, req.body.status);

  if (result.error === 'not_found') {
    return res.status(404).json({ error: `Issue '${req.params.id}' not found` });
  }
  if (result.error === 'invalid_status') {
    return res.status(422).json({ error: result.message });
  }
  if (result.error === 'invalid_transition') {
    return res.status(422).json({ error: result.message });
  }

  res.json(result.issue);
});

module.exports = router;
