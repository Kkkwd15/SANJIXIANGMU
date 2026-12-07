/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 全站搜索：物流商 + 服务网点 + 公告
 */

const { sun_success, sun_fail } = require('../utils/sun_response');
const { sun_carrier_list } = require('../models/sun_carrier_model');
const { sun_station_list } = require('../models/sun_station_model');
const { sun_notice_list } = require('../models/sun_notice_model');

// GET /api/sun_search?kw=顺丰
function search(req, res) {
  const kw = String(req.query.kw || '').trim();
  if (!kw) return sun_fail(res, '请输入搜索关键词', 1);
  if (kw.length > 20) return sun_fail(res, '关键词过长', 1);

  const carriers = sun_carrier_list({ size: 20, offset: 0, kw }).list;
  const stations = sun_station_list({ size: 20, offset: 0, kw }).list;
  const notices = sun_notice_list(30).filter((n) => n.title.includes(kw) || n.content.includes(kw));

  sun_success(res, {
    kw,
    carriers,
    stations,
    notices,
    total: carriers.length + stations.length + notices.length
  });
}

module.exports = { search };
