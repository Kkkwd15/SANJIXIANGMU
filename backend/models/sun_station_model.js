/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 服务网点数据访问层
 */

const { sun_query, sun_get, sun_run } = require('../config/sun_db');

function sun_station_list({ offset = 0, size = 10, city = '', kw = '' } = {}) {
  const params = [];
  let where = 'status = 1';
  if (city && city !== '全部') {
    where += ' AND city = ?';
    params.push(city);
  }
  if (kw) {
    where += ' AND (name LIKE ? OR address LIKE ? OR district LIKE ?)';
    params.push(`%${kw}%`, `%${kw}%`, `%${kw}%`);
  }
  const list = sun_query(`SELECT * FROM sun_station WHERE ${where} ORDER BY id ASC LIMIT ? OFFSET ?`, [...params, size, offset]);
  const total = sun_get(`SELECT COUNT(*) AS c FROM sun_station WHERE ${where}`, params).c;
  return { list, total };
}

function sun_station_find(id) {
  return sun_get('SELECT * FROM sun_station WHERE id = ?', [id]);
}

function sun_station_create(data) {
  const result = sun_run(
    `INSERT INTO sun_station (name, city, district, address, phone, business_hours, lng, lat, status)
     VALUES (?,?,?,?,?,?,?,?,?)`,
    [data.name, data.city, data.district, data.address, data.phone, data.business_hours || '08:00-20:00',
      Number(data.lng) || 0, Number(data.lat) || 0, Number(data.status ?? 1)]
  );
  return Number(result.lastInsertRowid);
}

function sun_station_update(id, data) {
  const result = sun_run(
    `UPDATE sun_station SET name = ?, city = ?, district = ?, address = ?, phone = ?, business_hours = ?,
      lng = ?, lat = ?, status = ? WHERE id = ?`,
    [data.name, data.city, data.district, data.address, data.phone, data.business_hours || '08:00-20:00',
      Number(data.lng) || 0, Number(data.lat) || 0, Number(data.status ?? 1), id]
  );
  return result.changes;
}

function sun_station_remove(id) {
  return sun_run('DELETE FROM sun_station WHERE id = ?', [id]).changes;
}

module.exports = { sun_station_list, sun_station_find, sun_station_create, sun_station_update, sun_station_remove };
