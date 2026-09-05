const { Router } = require('express');
const { asyncHandler } = require('../../middleware/asyncHandler');
const { requireAuth } = require('../../middleware/auth');
const controller = require('./dashboard.controller');

const router = Router();

router.use(requireAuth);

router.get('/summary', asyncHandler(controller.summary));

module.exports = router;
