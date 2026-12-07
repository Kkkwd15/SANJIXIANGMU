/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 * 用户订单路由（挂载于 /api/sun_orders，全部需登录）
 */

const express = require('express');
const router = express.Router();
const { sun_auth } = require('../middleware/sun_auth');
const { sun_wrap } = require('../middleware/sun_wrap');
const controller = require('../controllers/sun_order_controller');

router.use(sun_auth);
router.get('/my', sun_wrap(controller.my));
router.get('/detail', sun_wrap(controller.detail));
router.post('/', sun_wrap(controller.create));

module.exports = router;
