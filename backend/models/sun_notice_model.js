/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 首页公告数据访问层
 */

const { sun_query } = require('../config/sun_db');

function sun_notice_list(limit = 6) {
  return sun_query('SELECT * FROM sun_notice ORDER BY id DESC LIMIT ?', [limit]);
}

module.exports = { sun_notice_list };
