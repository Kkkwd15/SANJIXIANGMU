/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 订单数据访问层
 */

const crypto = require('crypto');
const { sun_query, sun_get, sun_run } = require('../config/sun_db');

const SUN_ORDER_SQL = `SELECT o.*, c.name AS carrier_name, c.code AS carrier_code, c.delivery_days AS carrier_days,
  u.username AS user_name
  FROM sun_order o
  LEFT JOIN sun_carrier c ON c.id = o.carrier_id
  LEFT JOIN sun_user u ON u.id = o.user_id`;

function sun_order_no() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `CN${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}${crypto.randomInt(1000, 9999)}`;
}

function sun_order_create(data, created_at) {
  let no = sun_order_no();
  let guard = 0;
  while (sun_get('SELECT id FROM sun_order WHERE order_no = ?', [no]) && guard++ < 5) {
    no = sun_order_no();
  }
  const result = sun_run(
    `INSERT INTO sun_order (order_no, user_id, carrier_id, sender_name, sender_phone, sender_city, sender_address,
      receiver_name, receiver_phone, receiver_city, receiver_address, weight, goods_type, fragile, insure, price,
      status, remark, created_at, updated_at)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [
      no, data.user_id, data.carrier_id, data.sender_name, data.sender_phone, data.sender_city, data.sender_address,
      data.receiver_name, data.receiver_phone, data.receiver_city, data.receiver_address, Number(data.weight),
      data.goods_type || '日用品', Number(data.fragile) ? 1 : 0, Number(data.insure) ? 1 : 0, Number(data.price),
      data.status || '待揽收', data.remark || '', created_at, created_at
    ]
  );
  return { id: Number(result.lastInsertRowid), order_no: no };
}

function sun_order_find(id) {
  return sun_get(`${SUN_ORDER_SQL} WHERE o.id = ?`, [id]);
}

function sun_order_find_by_no(no) {
  return sun_get(`${SUN_ORDER_SQL} WHERE o.order_no = ?`, [no]);
}

function sun_order_my(userId, { offset = 0, size = 10, status = '' } = {}) {
  const params = [userId];
  let where = 'o.user_id = ?';
  if (status && status !== '全部') {
    where += ' AND o.status = ?';
    params.push(status);
  }
  const list = sun_query(`${SUN_ORDER_SQL} WHERE ${where} ORDER BY o.created_at DESC, o.id DESC LIMIT ? OFFSET ?`, [...params, size, offset]);
  const total = sun_get(`SELECT COUNT(*) AS c FROM sun_order o WHERE ${where}`, params).c;
  return { list, total };
}

function sun_order_my_stats(userId) {
  const rows = sun_query(
    'SELECT status, COUNT(*) AS c FROM sun_order WHERE user_id = ? GROUP BY status',
    [userId]
  );
  const stats = { 全部: 0, 待揽收: 0, 运输中: 0, 已签收: 0, 已取消: 0 };
  rows.forEach((r) => {
    stats[r.status] = r.c;
    stats.全部 += r.c;
  });
  return stats;
}

function sun_order_admin_list({ offset = 0, size = 10, kw = '', status = '' } = {}) {
  const params = [];
  let where = '1 = 1';
  if (status && status !== '全部') {
    where += ' AND o.status = ?';
    params.push(status);
  }
  if (kw) {
    where += ' AND (o.order_no LIKE ? OR o.receiver_name LIKE ? OR o.receiver_phone LIKE ? OR c.name LIKE ?)';
    params.push(`%${kw}%`, `%${kw}%`, `%${kw}%`, `%${kw}%`);
  }
  const list = sun_query(`${SUN_ORDER_SQL} WHERE ${where} ORDER BY o.created_at DESC, o.id DESC LIMIT ? OFFSET ?`, [...params, size, offset]);
  const total = sun_get(
    `SELECT COUNT(*) AS c FROM sun_order o LEFT JOIN sun_carrier c ON c.id = o.carrier_id WHERE ${where}`,
    params
  ).c;
  return { list, total };
}

function sun_order_update(id, data, updated_at) {
  const result = sun_run(
    `UPDATE sun_order SET carrier_id = ?, receiver_name = ?, receiver_phone = ?, receiver_city = ?,
      receiver_address = ?, weight = ?, goods_type = ?, price = ?, status = ?, remark = ?, updated_at = ?
     WHERE id = ?`,
    [
      Number(data.carrier_id), data.receiver_name, data.receiver_phone, data.receiver_city, data.receiver_address,
      Number(data.weight), data.goods_type || '日用品', Number(data.price), data.status || '待揽收',
      data.remark || '', updated_at, id
    ]
  );
  return result.changes;
}

function sun_order_remove(id) {
  return sun_run('DELETE FROM sun_order WHERE id = ?', [id]).changes;
}

function sun_order_count() {
  return sun_get('SELECT COUNT(*) AS c FROM sun_order').c;
}

function sun_order_count_today(today) {
  return sun_get('SELECT COUNT(*) AS c FROM sun_order WHERE substr(created_at, 1, 10) = ?', [today]).c;
}

function sun_order_income() {
  const row = sun_get("SELECT IFNULL(SUM(price), 0) AS s FROM sun_order WHERE status <> '已取消'");
  return Math.round(Number(row.s) * 100) / 100;
}

function sun_order_trend(days = 7) {
  return sun_query(
    `SELECT substr(created_at, 1, 10) AS day, COUNT(*) AS c
     FROM sun_order GROUP BY day ORDER BY day DESC LIMIT ?`,
    [days]
  );
}

function sun_order_by_carrier() {
  return sun_query(
    `SELECT c.name AS name, COUNT(o.id) AS value
     FROM sun_carrier c LEFT JOIN sun_order o ON o.carrier_id = c.id
     GROUP BY c.id ORDER BY value DESC`
  );
}

function sun_order_by_status() {
  return sun_query('SELECT status AS name, COUNT(*) AS value FROM sun_order GROUP BY status ORDER BY value DESC');
}

function sun_order_latest(limit = 5) {
  return sun_query(`${SUN_ORDER_SQL} ORDER BY o.created_at DESC, o.id DESC LIMIT ?`, [limit]);
}

module.exports = {
  sun_order_create,
  sun_order_find,
  sun_order_find_by_no,
  sun_order_my,
  sun_order_my_stats,
  sun_order_admin_list,
  sun_order_update,
  sun_order_remove,
  sun_order_count,
  sun_order_count_today,
  sun_order_income,
  sun_order_trend,
  sun_order_by_carrier,
  sun_order_by_status,
  sun_order_latest
};
