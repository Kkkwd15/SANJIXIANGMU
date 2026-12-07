/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 轻量 JWT 风格令牌：base64url(payload).HMAC-SHA256(payload)
 * payload: { id, username, role, exp }
 */

const crypto = require('crypto');

const SUN_SECRET = process.env.SUN_TOKEN_SECRET || 'sunning_24001011016_secret';
const SUN_EXPIRE = 24 * 60 * 60 * 1000; // 24 小时

function sun_b64(obj) {
  return Buffer.from(JSON.stringify(obj)).toString('base64url');
}

function sun_sign(user) {
  const payload = {
    id: user.id,
    username: user.username,
    role: user.role,
    exp: Date.now() + SUN_EXPIRE
  };
  const body = sun_b64(payload);
  const sign = crypto.createHmac('sha256', SUN_SECRET).update(body).digest('base64url');
  return `${body}.${sign}`;
}

function sun_verify(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [body, sign] = token.split('.');
  const expect = crypto.createHmac('sha256', SUN_SECRET).update(body).digest('base64url');
  if (expect !== sign) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (!payload.exp || payload.exp < Date.now()) return null;
    return payload;
  } catch (err) {
    return null;
  }
}

module.exports = { sun_sign, sun_verify };
