/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 * 运费试算路由（挂载于 /api/sun_quote）
 */

const express = require('express');
const router = express.Router();
const { sun_wrap } = require('../middleware/sun_wrap');
const controller = require('../controllers/sun_quote_controller');

router.post('/calc', sun_wrap(controller.calc));

module.exports = router;
