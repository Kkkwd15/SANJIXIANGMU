/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 物流轨迹查询接口
 */

const { sun_success, sun_fail } = require('../utils/sun_response');
const { sun_order_find_by_no } = require('../models/sun_order_model');
const { sun_track_by_no } = require('../models/sun_track_model');

// GET /api/sun_track/query?no=CN2026120001
function query(req, res) {
  const no = String(req.query.no || '').trim().toUpperCase();
  if (!no) return sun_fail(res, '请输入快递单号', 1);
  if (no.length < 6) return sun_fail(res, '快递单号格式不正确', 1);

  const order = sun_order_find_by_no(no);
  if (!order) return sun_fail(res, '未查询到该单号，请核对后重试', 404);

  const nodes = sun_track_by_no(no);
  sun_success(res, {
    order: {
      order_no: order.order_no,
      status: order.status,
      carrier_name: order.carrier_name,
      receiver_city: order.receiver_city,
      receiver_name: order.receiver_name,
      weight: order.weight,
      created_at: order.created_at
    },
    nodes,
    tip: nodes.length ? '' : '快递员正在揽收中，请稍后再试'
  });
}

module.exports = { query };
