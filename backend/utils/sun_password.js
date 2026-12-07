/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 密码加盐哈希（pbkdf2-sha256，10 万次迭代），数据库中不存明文
 */

const crypto = require('crypto');

function sun_make_salt() {
  return crypto.randomBytes(8).toString('hex');
}

function sun_hash_password(password, salt) {
  return crypto.pbkdf2Sync(String(password), String(salt), 100000, 32, 'sha256').toString('hex');
}

function sun_verify_password(password, salt, hash) {
  const target = sun_hash_password(password, salt);
  const a = Buffer.from(target);
  const b = Buffer.from(String(hash));
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

module.exports = { sun_make_salt, sun_hash_password, sun_verify_password };
