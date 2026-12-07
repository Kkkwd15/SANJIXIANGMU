/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 * 网点路由（挂载于 /api/sun_stations）
 */

const express = require('express');
const router = express.Router();
const { sun_wrap } = require('../middleware/sun_wrap');
const controller = require('../controllers/sun_station_controller');

router.get('/list', sun_wrap(controller.list));

module.exports = router;
