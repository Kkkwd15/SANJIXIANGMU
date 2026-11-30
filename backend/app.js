/**
 * 姓名：孙宁 | 学号：24001011016 |
 * 时间：2026-11-30 | 大模型：Auto
 *
 * KK民宿服务网站 后端入口
 * - 端口固定 9016
 * - 所有接口以 /api/ 为前缀（RESTful + MVC）
 * - express.static 托管 frontend/ 目录
 * - 支持所有跨域访问
 */

const path = require('path');
const express = require('express');
const cors = require('cors');

const app = express();
const sun_port = process.env.SUN_PORT || 9016;

// 支持所有跨域访问
app.use(cors());

// 解析 JSON 与表单请求体
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 以 express.static 托管 frontend/ 目录
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// /api/ 前缀路由挂载（后续按模块追加）
app.use('/api/sun_db', require('./routes/sun_db_routes'));
// app.use('/api/sun_users', require('./routes/sun_user_routes'));

// 统一 JSON 响应格式：{ code, msg, data }
app.get('/api/sun_health', (req, res) => {
  res.json({ code: 0, msg: '服务正常运行', data: { port: sun_port } });
});

// 404 兜底（API）
app.use('/api', (req, res) => {
  res.status(404).json({ code: 404, msg: '接口不存在', data: null });
});

// 启动服务
app.listen(sun_port, () => {
  console.log(`[sun] KK民宿服务网站后端已启动：http://localhost:${sun_port}`);
});
