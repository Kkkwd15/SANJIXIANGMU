/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 * 全站搜索路由（挂载于 /api/sun_search）
 */

const express = require('express');
const router = express.Router();
const { sun_wrap } = require('../middleware/sun_wrap');
const controller = require('../controllers/sun_search_controller');

router.get('/', sun_wrap(controller.search));

module.exports = router;
