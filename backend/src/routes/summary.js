const { Router } = require('express');
const Issue = require('../models/issue');

const router = Router();

router.get('/', (req, res) => {
  const summary = Issue.getSummary();
  res.json(summary);
});

module.exports = router;
