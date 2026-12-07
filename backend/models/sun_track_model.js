/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 物流轨迹数据访问层
 */

const { sun_query, sun_run } = require('../config/sun_db');

function sun_track_by_no(orderNo) {
  return sun_query('SELECT * FROM sun_track WHERE order_no = ? ORDER BY node_time DESC', [orderNo]);
}

function sun_track_create({ order_no, node_desc, node_city, node_time, node_status }) {
  return sun_run(
    'INSERT INTO sun_track (order_no, node_desc, node_city, node_time, node_status) VALUES (?,?,?,?,?)',
    [order_no, node_desc, node_city, node_time, node_status || 'current']
  ).changes;
}

function sun_track_latest_no() {
  return sun_query('SELECT DISTINCT order_no FROM sun_track ORDER BY order_no DESC LIMIT 5');
}

module.exports = { sun_track_by_no, sun_track_create, sun_track_latest_no };
