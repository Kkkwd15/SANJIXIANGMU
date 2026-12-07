/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 鉴权中间件：sun_auth（登录校验）、sun_admin_guard（管理员校验）
 * 未登录统一返回 401，前端统一拦截跳转登录页
 */

const { sun_verify } = require('../utils/sun_token');
const { sun_fail } = require('../utils/sun_response');

function sun_auth(req, res, next) {
  const raw = req.headers.authorization || '';
  const token = raw.startsWith('Bearer ') ? raw.slice(7) : raw;
  const payload = sun_verify(token);
  if (!payload) return sun_fail(res, '未登录或登录已过期', 401);
  req.sun_user = payload;
  next();
}

function sun_admin_guard(req, res, next) {
  if (!req.sun_user) return sun_fail(res, '未登录或登录已过期', 401);
  if (req.sun_user.role !== 'admin') return sun_fail(res, '无管理员权限', 403);
  next();
}

module.exports = { sun_auth, sun_admin_guard };
