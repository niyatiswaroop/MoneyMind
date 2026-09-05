const { Router } = require('express');
const { requireAuth } = require('../../middleware/auth');

const router = Router();

router.use(requireAuth);

router.get('/', (req, res) => {
  res.json({ message: 'Export/reporting is not implemented yet', exports: [] });
});

module.exports = router;
