/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 用户端订单接口：我的订单 / 订单详情 / 下单
 */

const { sun_success, sun_fail, sun_page_data, sun_now } = require('../utils/sun_response');
const { sun_parse_page } = require('../utils/sun_paginate');
const { sun_carrier_find } = require('../models/sun_carrier_model');
const { sun_calc_price } = require('../utils/sun_recommend');
const {
  sun_order_create,
  sun_order_find,
  sun_order_find_by_no,
  sun_order_my,
  sun_order_my_stats
} = require('../models/sun_order_model');
const { sun_track_by_no } = require('../models/sun_track_model');

// GET /api/sun_orders/my?page=1&size=10&status=全部
function my(req, res) {
  const { page, size, offset } = sun_parse_page(req.query);
  const status = String(req.query.status || '全部');
  const { list, total } = sun_order_my(req.sun_user.id, { offset, size, status });
  sun_success(res, {
    ...sun_page_data(list, total, page, size),
    stats: sun_order_my_stats(req.sun_user.id)
  });
}

// GET /api/sun_orders/detail?id=1 或 ?no=CN2026...
function detail(req, res) {
  const id = Number(req.query.id);
  const no = String(req.query.no || '').trim();
  const order = id ? sun_order_find(id) : sun_order_find_by_no(no);
  if (!order) return sun_fail(res, '订单不存在', 404);
  if (order.user_id !== req.sun_user.id && req.sun_user.role !== 'admin') {
    return sun_fail(res, '无权查看该订单', 403);
  }
  sun_success(res, { order, nodes: sun_track_by_no(order.order_no) });
}

// POST /api/sun_orders
function create(req, res) {
  const b = req.body || {};
  const required = [
    ['sender_name', '寄件人姓名'],
    ['sender_phone', '寄件人手机号'],
    ['sender_city', '寄件城市'],
    ['sender_address', '寄件地址'],
    ['receiver_name', '收件人姓名'],
    ['receiver_phone', '收件人手机号'],
    ['receiver_city', '收件城市'],
    ['receiver_address', '收件地址']
  ];
  for (const [key, label] of required) {
    if (!String(b[key] || '').trim()) return sun_fail(res, `请填写${label}`, 1);
  }
  if (!/^1[3-9]\d{9}$/.test(String(b.sender_phone))) return sun_fail(res, '寄件人手机号格式不正确', 1);
  if (!/^1[3-9]\d{9}$/.test(String(b.receiver_phone))) return sun_fail(res, '收件人手机号格式不正确', 1);

  const weight = Number(b.weight);
  if (!Number.isFinite(weight) || weight <= 0 || weight > 100) return sun_fail(res, '请输入 1-100kg 的有效重量', 1);

  const carrier = sun_carrier_find(Number(b.carrier_id));
  if (!carrier) return sun_fail(res, '请选择物流商', 1);

  const price = sun_calc_price(carrier, weight);
  const { order_no } = sun_order_create(
    {
      user_id: req.sun_user.id,
      carrier_id: carrier.id,
      sender_name: String(b.sender_name).trim(),
      sender_phone: String(b.sender_phone).trim(),
      sender_city: String(b.sender_city).trim(),
      sender_address: String(b.sender_address).trim(),
      receiver_name: String(b.receiver_name).trim(),
      receiver_phone: String(b.receiver_phone).trim(),
      receiver_city: String(b.receiver_city).trim(),
      receiver_address: String(b.receiver_address).trim(),
      weight,
      goods_type: b.goods_type,
      fragile: b.fragile,
      insure: b.insure,
      price,
      remark: b.remark
    },
    sun_now()
  );

  sun_success(res, { order_no, price, carrier: carrier.name }, '下单成功，快递员将尽快上门揽收');
}

module.exports = { my, detail, create };
