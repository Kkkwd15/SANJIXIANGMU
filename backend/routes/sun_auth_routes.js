/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 * 认证路由（挂载于 /api/sun_auth）
 */

const express = require('express');
const router = express.Router();
const { sun_auth } = require('../middleware/sun_auth');
const { sun_wrap } = require('../middleware/sun_wrap');
const controller = require('../controllers/sun_auth_controller');

router.post('/register', sun_wrap(controller.register));
router.post('/login', sun_wrap(controller.login));
router.get('/me', sun_auth, sun_wrap(controller.me));

module.exports = router;
