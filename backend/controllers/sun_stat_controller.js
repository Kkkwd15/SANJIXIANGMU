/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 仪表盘统计接口：卡片数据 + 近 7 天趋势 + 物流商占比 + 状态分布 + 最新订单
 */

const { sun_success, sun_now } = require('../utils/sun_response');
const { sun_user_count } = require('../models/sun_user_model');
const { sun_carrier_count } = require('../models/sun_carrier_model');
const {
  sun_order_count,
  sun_order_count_today,
  sun_order_income,
  sun_order_trend,
  sun_order_by_carrier,
  sun_order_by_status,
  sun_order_latest
} = require('../models/sun_order_model');

// GET /api/sun_admin/stat/overview
function overview(req, res) {
  const today = sun_now().slice(0, 10);
  const trendRows = sun_order_trend(7);
  const map = new Map(trendRows.map((r) => [r.day, r.c]));

  // 近 7 天日期补零
  const dates = [];
  const counts = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const p = (n) => String(n).padStart(2, '0');
    const key = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
    dates.push(key.slice(5));
    counts.push(map.get(key) || 0);
  }

  sun_success(res, {
    cards: {
      orders: sun_order_count(),
      orders_today: sun_order_count_today(today),
      users: sun_user_count(),
      carriers: sun_carrier_count(),
      income: sun_order_income()
    },
    trend: { dates, counts },
    by_carrier: sun_order_by_carrier(),
    by_status: sun_order_by_status(),
    latest: sun_order_latest(5)
  });
}

module.exports = { overview };
