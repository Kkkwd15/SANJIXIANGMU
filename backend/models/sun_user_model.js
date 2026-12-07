/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 用户数据访问层（返回给前端时绝不包含 password_hash / salt）
 */

const { sun_query, sun_get, sun_run } = require('../config/sun_db');

const SUN_PUBLIC_FIELDS = 'id, username, phone, email, avatar, role, status, created_at';

function sun_user_safe(row) {
  if (!row) return null;
  const { password_hash, salt, ...rest } = row;
  return rest;
}

function sun_user_find_by_username(username) {
  return sun_get('SELECT * FROM sun_user WHERE username = ?', [username]);
}

function sun_user_find_by_phone(phone) {
  return sun_get('SELECT * FROM sun_user WHERE phone = ?', [phone]);
}

function sun_user_find(id) {
  return sun_get(`SELECT ${SUN_PUBLIC_FIELDS} FROM sun_user WHERE id = ?`, [id]);
}

function sun_user_create({ username, password_hash, salt, phone, email, avatar, role, created_at }) {
  const result = sun_run(
    `INSERT INTO sun_user (username, password_hash, salt, phone, email, avatar, role, status, created_at)
     VALUES (?,?,?,?,?,?,?,1,?)`,
    [username, password_hash, salt, phone, email || '', avatar || 'images/sun_avatar.png', role || 'user', created_at]
  );
  return Number(result.lastInsertRowid);
}

function sun_user_list({ offset = 0, size = 10, kw = '' } = {}) {
  const params = [];
  let where = '1 = 1';
  if (kw) {
    where += ' AND (username LIKE ? OR phone LIKE ? OR email LIKE ?)';
    params.push(`%${kw}%`, `%${kw}%`, `%${kw}%`);
  }
  const list = sun_query(
    `SELECT ${SUN_PUBLIC_FIELDS} FROM sun_user WHERE ${where} ORDER BY id ASC LIMIT ? OFFSET ?`,
    [...params, size, offset]
  );
  const total = sun_get(`SELECT COUNT(*) AS c FROM sun_user WHERE ${where}`, params).c;
  return { list, total };
}

function sun_user_update(id, data) {
  const result = sun_run(
    'UPDATE sun_user SET email = ?, role = ?, status = ?, phone = ? WHERE id = ?',
    [data.email || '', data.role || 'user', Number(data.status) ? 1 : 0, data.phone, id]
  );
  return result.changes;
}

function sun_user_remove(id) {
  return sun_run('DELETE FROM sun_user WHERE id = ?', [id]).changes;
}

function sun_user_count() {
  return sun_get('SELECT COUNT(*) AS c FROM sun_user').c;
}

module.exports = {
  sun_user_safe,
  sun_user_find_by_username,
  sun_user_find_by_phone,
  sun_user_find,
  sun_user_create,
  sun_user_list,
  sun_user_update,
  sun_user_remove,
  sun_user_count
};
