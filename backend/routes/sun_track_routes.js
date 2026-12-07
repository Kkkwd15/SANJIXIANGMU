/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 * 轨迹查询路由（挂载于 /api/sun_track）
 */

const express = require('express');
const router = express.Router();
const { sun_wrap } = require('../middleware/sun_wrap');
const controller = require('../controllers/sun_track_controller');

router.get('/query', sun_wrap(controller.query));

module.exports = router;
