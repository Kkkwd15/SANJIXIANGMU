/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 物流商数据访问层
 */

const { sun_query, sun_get, sun_run } = require('../config/sun_db');

function sun_map_carrier(row) {
  if (!row) return null;
  return {
    ...row,
    tags: row.tags ? String(row.tags).split(',').filter(Boolean) : [],
    support_cities: row.support_cities ? String(row.support_cities).split(',').filter(Boolean) : []
  };
}

/** 分页/分类/排序/关键词 查询 */
function sun_carrier_list({ offset = 0, size = 10, category = '', sort = 'default', kw = '' } = {}) {
  const where = ['1 = 1'];
  const params = [];
  if (category && category !== '全部') {
    where.push('category = ?');
    params.push(category);
  }
  if (kw) {
    where.push('(name LIKE ? OR tags LIKE ? OR intro LIKE ?)');
    params.push(`%${kw}%`, `%${kw}%`, `%${kw}%`);
  }
  const orderBy = {
    price_asc: 'base_price ASC',
    price_desc: 'base_price DESC',
    speed: 'delivery_days ASC',
    rep: 'reputation DESC'
  }[sort] || 'sort ASC';

  const list = sun_query(
    `SELECT * FROM sun_carrier WHERE ${where.join(' AND ')} ORDER BY ${orderBy} LIMIT ? OFFSET ?`,
    [...params, size, offset]
  );
  const total = sun_get(`SELECT COUNT(*) AS c FROM sun_carrier WHERE ${where.join(' AND ')}`, params).c;
  return { list: list.map(sun_map_carrier), total };
}

function sun_carrier_find(id) {
  return sun_map_carrier(sun_get('SELECT * FROM sun_carrier WHERE id = ?', [id]));
}

function sun_carrier_all() {
  return sun_query('SELECT * FROM sun_carrier WHERE status = 1 ORDER BY sort ASC').map(sun_map_carrier);
}

function sun_carrier_related(id, category, limit = 3) {
  return sun_query(
    'SELECT * FROM sun_carrier WHERE id <> ? AND (category = ? OR status = 1) AND status = 1 ORDER BY sort ASC LIMIT ?',
    [id, category, limit]
  ).map(sun_map_carrier);
}

function sun_carrier_create(data) {
  const result = sun_run(
    `INSERT INTO sun_carrier (name, code, logo, category, base_price, price_per_kg, delivery_days, reputation,
      fragile_support, support_cities, tags, intro, status, sort, created_at)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [
      data.name, data.code, data.logo || 'box', data.category, Number(data.base_price), Number(data.price_per_kg),
      Number(data.delivery_days), Number(data.reputation), Number(data.fragile_support) ? 1 : 0,
      data.support_cities || '全国', data.tags || '', data.intro || '', Number(data.status ?? 1),
      Number(data.sort ?? 99), data.created_at
    ]
  );
  return Number(result.lastInsertRowid);
}

function sun_carrier_update(id, data) {
  const result = sun_run(
    `UPDATE sun_carrier SET name = ?, code = ?, logo = ?, category = ?, base_price = ?, price_per_kg = ?,
      delivery_days = ?, reputation = ?, fragile_support = ?, support_cities = ?, tags = ?, intro = ?,
      status = ?, sort = ? WHERE id = ?`,
    [
      data.name, data.code, data.logo || 'box', data.category, Number(data.base_price), Number(data.price_per_kg),
      Number(data.delivery_days), Number(data.reputation), Number(data.fragile_support) ? 1 : 0,
      data.support_cities || '全国', data.tags || '', data.intro || '', Number(data.status ?? 1),
      Number(data.sort ?? 99), id
    ]
  );
  return result.changes;
}

function sun_carrier_remove(id) {
  return sun_run('DELETE FROM sun_carrier WHERE id = ?', [id]).changes;
}

function sun_carrier_count() {
  return sun_get('SELECT COUNT(*) AS c FROM sun_carrier').c;
}

module.exports = {
  sun_map_carrier,
  sun_carrier_list,
  sun_carrier_find,
  sun_carrier_all,
  sun_carrier_related,
  sun_carrier_create,
  sun_carrier_update,
  sun_carrier_remove,
  sun_carrier_count
};
