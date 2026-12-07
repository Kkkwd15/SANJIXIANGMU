/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 菜鸟物流网站（移动端）后端入口
 * - 端口 9016，接口统一 /api/ 前缀（RESTful + MVC）
 * - express.static 托管 frontend/ 目录
 * - SQLite 数据库（路径 A），首次运行先执行 npm run db:init
 */

require('dotenv').config({ path: require('path').join(__dirname, '.env') });

const path = require('path');
const express = require('express');
const cors = require('cors');

const app = express();
const sun_port = process.env.SUN_PORT || 9016;

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// 静态资源（前端页面）
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// 健康检查
app.get('/api/sun_health', (req, res) => {
  res.json({
    code: 0,
    message: 'ok',
    data: { service: '菜鸟物流网站后端', port: Number(sun_port), time: new Date().toISOString() }
  });
});

// 业务路由
app.use('/api/sun_carriers', require('./routes/sun_carrier_routes'));
app.use('/api/sun_search', require('./routes/sun_search_routes'));
app.use('/api/sun_auth', require('./routes/sun_auth_routes'));
app.use('/api/sun_orders', require('./routes/sun_order_routes'));
app.use('/api/sun_track', require('./routes/sun_track_routes'));
app.use('/api/sun_stations', require('./routes/sun_station_routes'));
app.use('/api/sun_quote', require('./routes/sun_quote_routes'));
app.use('/api/sun_ai', require('./routes/sun_ai_routes'));
app.use('/api/sun_notice', require('./routes/sun_notice_routes'));
app.use('/api/sun_captcha', require('./routes/sun_captcha_routes'));
app.use('/api/sun_admin', require('./routes/sun_admin_routes'));

// API 404 兜底
app.use('/api', (req, res) => {
  res.status(404).json({ code: 404, message: '接口不存在', data: null });
});

// 统一错误处理
app.use((err, req, res, next) => {
  console.error('[sun] 未捕获异常：', err);
  res.status(500).json({ code: 500, message: '服务器内部错误', data: null });
});

app.listen(sun_port, () => {
  console.log(`[sun] 菜鸟物流网站已启动：http://localhost:${sun_port}`);
  console.log(`[sun] 管理端入口：http://localhost:${sun_port}/admin/index.html`);
});
