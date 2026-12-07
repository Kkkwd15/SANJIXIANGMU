/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 * AI 助手路由（挂载于 /api/sun_ai）
 */

const express = require('express');
const router = express.Router();
const { sun_wrap } = require('../middleware/sun_wrap');
const controller = require('../controllers/sun_ai_controller');

router.post('/advise', sun_wrap(controller.advise));

module.exports = router;
