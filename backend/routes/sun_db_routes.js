/**
 * 姓名：孙宁 | 学号：24001011016 |
 * 时间：2026-11-30 | 大模型：Auto
 *
 * 数据库相关路由（/api/ 前缀）
 */

const express = require('express');
const router = express.Router();
const { sun_connect } = require('../controllers/sun_db_controller');

// 测试数据库连接
router.post('/connect', sun_connect);

module.exports = router;
