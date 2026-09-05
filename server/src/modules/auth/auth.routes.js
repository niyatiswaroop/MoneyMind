const { Router } = require('express');
const { asyncHandler } = require('../../middleware/asyncHandler');
const { requireAuth } = require('../../middleware/auth');
const controller = require('./auth.controller');

const router = Router();

router.post('/register', asyncHandler(controller.register));
router.post('/login', asyncHandler(controller.login));
router.get('/me', requireAuth, asyncHandler(controller.me));
router.patch('/me', requireAuth, asyncHandler(controller.updateMe));
router.post('/change-password', requireAuth, asyncHandler(controller.changePassword));
router.delete('/me', requireAuth, asyncHandler(controller.deleteAccount));

module.exports = router;
