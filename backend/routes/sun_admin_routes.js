/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 * 后台管理路由（挂载于 /api/sun_admin，需登录且为管理员）
 */

const express = require('express');
const router = express.Router();
const { sun_auth, sun_admin_guard } = require('../middleware/sun_auth');
const { sun_wrap } = require('../middleware/sun_wrap');
const admin = require('../controllers/sun_admin_controller');
const stat = require('../controllers/sun_stat_controller');

router.use(sun_auth, sun_admin_guard);

// 仪表盘
router.get('/stat/overview', sun_wrap(stat.overview));

// 订单
router.get('/orders', sun_wrap(admin.order_list));
router.post('/orders', sun_wrap(admin.order_create));
router.put('/orders/:id', sun_wrap(admin.order_update));
router.delete('/orders/:id', sun_wrap(admin.order_remove));

// 物流商
router.get('/carriers', sun_wrap(admin.carrier_list));
router.post('/carriers', sun_wrap(admin.carrier_create));
router.put('/carriers/:id', sun_wrap(admin.carrier_update));
router.delete('/carriers/:id', sun_wrap(admin.carrier_remove));

// 用户
router.get('/users', sun_wrap(admin.user_list));
router.post('/users', sun_wrap(admin.user_create));
router.put('/users/:id', sun_wrap(admin.user_update));
router.delete('/users/:id', sun_wrap(admin.user_remove));

// 网点
router.get('/stations', sun_wrap(admin.station_list));
router.post('/stations', sun_wrap(admin.station_create));
router.put('/stations/:id', sun_wrap(admin.station_update));
router.delete('/stations/:id', sun_wrap(admin.station_remove));

module.exports = router;
