/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 * 图形验证码路由（挂载于 /api/sun_captcha）
 */

const express = require('express');
const router = express.Router();
const { sun_wrap } = require('../middleware/sun_wrap');
const controller = require('../controllers/sun_captcha_controller');

router.get('/', sun_wrap(controller.create));

module.exports = router;
