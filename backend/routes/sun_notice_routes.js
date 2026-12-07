/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 * 公告路由（挂载于 /api/sun_notice）
 */

const express = require('express');
const router = express.Router();
const { sun_wrap } = require('../middleware/sun_wrap');
const controller = require('../controllers/sun_notice_controller');

router.get('/list', sun_wrap(controller.list));

module.exports = router;
