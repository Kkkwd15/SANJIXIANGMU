/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 后台管理接口：订单 / 物流商 / 用户 / 网点 的增删改查（含搜索与分页）
 * 所有接口均需管理员令牌（sun_auth + sun_admin_guard）
 */

const { sun_success, sun_fail, sun_page_data, sun_now } = require('../utils/sun_response');
const { sun_parse_page } = require('../utils/sun_paginate');
const { sun_calc_price } = require('../utils/sun_recommend');
const { sun_make_salt, sun_hash_password } = require('../utils/sun_password');
const {
  sun_order_create,
  sun_order_admin_list,
  sun_order_find,
  sun_order_update,
  sun_order_remove
} = require('../models/sun_order_model');
const {
  sun_carrier_list,
  sun_carrier_find,
  sun_carrier_create,
  sun_carrier_update,
  sun_carrier_remove
} = require('../models/sun_carrier_model');
const {
  sun_user_list,
  sun_user_create,
  sun_user_update,
  sun_user_remove,
  sun_user_find_by_username,
  sun_user_find_by_phone
} = require('../models/sun_user_model');
const {
  sun_station_list,
  sun_station_find,
  sun_station_create,
  sun_station_update,
  sun_station_remove
} = require('../models/sun_station_model');
const { sun_track_by_no, sun_track_create } = require('../models/sun_track_model');

/* ================= 订单管理 ================= */

// GET /api/sun_admin/orders?page=&size=&kw=&status=
function order_list(req, res) {
  const { page, size, offset } = sun_parse_page(req.query);
  const kw = String(req.query.kw || '').trim();
  const status = String(req.query.status || '');
  const { list, total } = sun_order_admin_list({ offset, size, kw, status });
  sun_success(res, sun_page_data(list, total, page, size));
}

// POST /api/sun_admin/orders  （后台代客下单 / 补录）
function order_create(req, res) {
  const b = req.body || {};
  const weight = Number(b.weight);
  const carrier = sun_carrier_find(Number(b.carrier_id));
  if (!carrier) return sun_fail(res, '请选择有效的物流商', 1);
  if (!Number.isFinite(weight) || weight <= 0 || weight > 100) return sun_fail(res, '重量需在 0.1-100kg 之间', 1);
  if (!/^1[3-9]\d{9}$/.test(String(b.receiver_phone || ''))) return sun_fail(res, '收件人手机号格式不正确', 1);
  if (!String(b.receiver_name || '').trim()) return sun_fail(res, '请填写收件人姓名');
  if (!String(b.receiver_city || '').trim()) return sun_fail(res, '请填写收件城市');
  if (!String(b.receiver_address || '').trim()) return sun_fail(res, '请填写收件地址');

  const userId = Number(b.user_id) || 2;
  const price = Number(b.price) > 0 ? Number(b.price) : sun_calc_price(carrier, weight);
  const now = sun_now();

  const { order_no } = sun_order_create(
    {
      user_id: userId,
      carrier_id: carrier.id,
      sender_name: String(b.sender_name || '菜鸟自营网点').trim(),
      sender_phone: String(b.sender_phone || '13800000001').trim(),
      sender_city: String(b.sender_city || '大连').trim(),
      sender_address: String(b.sender_address || '菜鸟自营网点代寄点').trim(),
      receiver_name: String(b.receiver_name).trim(),
      receiver_phone: String(b.receiver_phone).trim(),
      receiver_city: String(b.receiver_city).trim(),
      receiver_address: String(b.receiver_address).trim(),
      weight,
      goods_type: b.goods_type || '日用品',
      fragile: b.fragile,
      insure: b.insure,
      price,
      status: b.status || '待揽收',
      remark: b.remark
    },
    now
  );

  sun_success(res, { order_no, price }, '订单已创建');
}

// PUT /api/sun_admin/orders/:id
function order_update(req, res) {
  const id = Number(req.params.id);
  const old = sun_order_find(id);
  if (!old) return sun_fail(res, '订单不存在', 404);

  const b = req.body || {};
  const payload = {
    carrier_id: b.carrier_id ?? old.carrier_id,
    receiver_name: b.receiver_name ?? old.receiver_name,
    receiver_phone: b.receiver_phone ?? old.receiver_phone,
    receiver_city: b.receiver_city ?? old.receiver_city,
    receiver_address: b.receiver_address ?? old.receiver_address,
    weight: b.weight ?? old.weight,
    goods_type: b.goods_type ?? old.goods_type,
    price: b.price ?? old.price,
    status: b.status ?? old.status,
    remark: b.remark ?? old.remark
  };
  if (!sun_carrier_find(Number(payload.carrier_id))) return sun_fail(res, '物流商不存在', 1);
  if (!/^1[3-9]\d{9}$/.test(String(payload.receiver_phone))) return sun_fail(res, '收件人手机号格式不正确', 1);

  sun_order_update(id, payload, sun_now());

  // 状态变更自动补一条轨迹，保证前台查询有数据
  if (payload.status !== old.status && ['运输中', '已签收'].includes(payload.status)) {
    const nodes = sun_track_by_no(old.order_no);
    const desc = payload.status === '已签收'
      ? `快件已签收，签收人：${payload.receiver_name}（本人）`
      : `快件已从【${old.sender_city}】发出，正在运往【${payload.receiver_city}】`;
    if (!nodes.some((n) => n.node_desc === desc)) {
      sun_track_create({
        order_no: old.order_no,
        node_desc: desc,
        node_city: payload.status === '已签收' ? payload.receiver_city : old.sender_city,
        node_time: sun_now(),
        node_status: 'current'
      });
    }
  }
  sun_success(res, { id }, '订单已更新');
}

// DELETE /api/sun_admin/orders/:id
function order_remove(req, res) {
  const id = Number(req.params.id);
  if (!sun_order_find(id)) return sun_fail(res, '订单不存在', 404);
  sun_order_remove(id);
  sun_success(res, { id }, '订单已删除');
}

/* ================= 物流商管理 ================= */

function carrier_list(req, res) {
  const { page, size, offset } = sun_parse_page(req.query);
  const kw = String(req.query.kw || '').trim();
  const category = String(req.query.category || '');
  const { list, total } = sun_carrier_list({ offset, size, kw, category, sort: 'default' });
  sun_success(res, sun_page_data(list, total, page, size));
}

function carrier_check(b) {
  if (!String(b.name || '').trim()) return '请填写物流商名称';
  if (!/^[a-z]{2,10}$/.test(String(b.code || ''))) return '编码需为 2-10 位小写字母';
  if (!['经济', '特快', '大件'].includes(String(b.category))) return '分类只能是 经济 / 特快 / 大件';
  if (!(Number(b.base_price) >= 0)) return '首重价不能为负';
  if (!(Number(b.price_per_kg) >= 0)) return '续重单价不能为负';
  if (!(Number(b.delivery_days) >= 1 && Number(b.delivery_days) <= 15)) return '时效需在 1-15 天';
  if (!(Number(b.reputation) >= 0 && Number(b.reputation) <= 5)) return '口碑需在 0-5 之间';
  return null;
}

function carrier_create(req, res) {
  const b = req.body || {};
  const msg = carrier_check(b);
  if (msg) return sun_fail(res, msg, 1);
  const exists = sun_carrier_list({ size: 50, offset: 0, kw: b.code }).list.some((c) => c.code === b.code);
  if (exists) return sun_fail(res, '该编码已存在', 1);
  const id = sun_carrier_create({ ...b, created_at: sun_now() });
  sun_success(res, { id }, '物流商已新增');
}

function carrier_update(req, res) {
  const id = Number(req.params.id);
  if (!sun_carrier_find(id)) return sun_fail(res, '物流商不存在', 404);
  const b = req.body || {};
  const msg = carrier_check(b);
  if (msg) return sun_fail(res, msg, 1);
  sun_carrier_update(id, b);
  sun_success(res, { id }, '物流商已更新');
}

function carrier_remove(req, res) {
  const id = Number(req.params.id);
  if (!sun_carrier_find(id)) return sun_fail(res, '物流商不存在', 404);
  sun_carrier_remove(id);
  sun_success(res, { id }, '物流商已删除');
}

/* ================= 用户管理 ================= */

function user_list(req, res) {
  const { page, size, offset } = sun_parse_page(req.query);
  const kw = String(req.query.kw || '').trim();
  const { list, total } = sun_user_list({ offset, size, kw });
  sun_success(res, sun_page_data(list, total, page, size));
}

// POST /api/sun_admin/users （后台新增用户，默认密码 123456）
function user_create(req, res) {
  const b = req.body || {};
  const username = String(b.username || '').trim();
  const phone = String(b.phone || '').trim();
  if (!/^[a-zA-Z][a-zA-Z0-9_]{3,15}$/.test(username)) return sun_fail(res, '用户名需字母开头 4-16 位', 1);
  if (!/^1[3-9]\d{9}$/.test(phone)) return sun_fail(res, '手机号格式不正确', 1);
  if (sun_user_find_by_username(username)) return sun_fail(res, '用户名已存在', 1);
  if (sun_user_find_by_phone(phone)) return sun_fail(res, '手机号已存在', 1);

  const salt = sun_make_salt();
  const id = sun_user_create({
    username,
    phone,
    email: b.email || '',
    password_hash: sun_hash_password(b.password || '123456', salt),
    salt,
    role: b.role === 'admin' ? 'admin' : 'user',
    created_at: sun_now()
  });
  sun_success(res, { id }, '用户已创建，初始密码 123456');
}

function user_update(req, res) {
  const id = Number(req.params.id);
  const b = req.body || {};
  if (!/^1[3-9]\d{9}$/.test(String(b.phone || ''))) return sun_fail(res, '手机号格式不正确', 1);
  if (!['user', 'admin'].includes(String(b.role))) return sun_fail(res, '角色只能是 user / admin', 1);
  if (id === req.sun_user.id && Number(b.status) !== 1) return sun_fail(res, '不能禁用当前登录的管理员账号', 1);
  const changes = sun_user_update(id, b);
  if (!changes) return sun_fail(res, '用户不存在', 404);
  sun_success(res, { id }, '用户已更新');
}

function user_remove(req, res) {
  const id = Number(req.params.id);
  if (id === req.sun_user.id) return sun_fail(res, '不能删除当前登录的账号', 1);
  const changes = sun_user_remove(id);
  if (!changes) return sun_fail(res, '用户不存在', 404);
  sun_success(res, { id }, '用户已删除');
}

/* ================= 网点管理 ================= */

function station_list(req, res) {
  const { page, size, offset } = sun_parse_page(req.query);
  const kw = String(req.query.kw || '').trim();
  const city = String(req.query.city || '全部');
  const { list, total } = sun_station_list({ offset, size, kw, city });
  sun_success(res, sun_page_data(list, total, page, size));
}

function station_check(b) {
  if (!String(b.name || '').trim()) return '请填写网点名称';
  if (!String(b.city || '').trim()) return '请填写所在城市';
  if (!String(b.address || '').trim()) return '请填写详细地址';
  if (!/^[\d\-]{7,13}$/.test(String(b.phone || ''))) return '联系电话格式不正确';
  return null;
}

function station_create(req, res) {
  const b = req.body || {};
  const msg = station_check(b);
  if (msg) return sun_fail(res, msg, 1);
  const id = sun_station_create(b);
  sun_success(res, { id }, '网点已新增');
}

function station_update(req, res) {
  const id = Number(req.params.id);
  if (!sun_station_find(id)) return sun_fail(res, '网点不存在', 404);
  const b = req.body || {};
  const msg = station_check(b);
  if (msg) return sun_fail(res, msg, 1);
  sun_station_update(id, b);
  sun_success(res, { id }, '网点已更新');
}

function station_remove(req, res) {
  const id = Number(req.params.id);
  if (!sun_station_find(id)) return sun_fail(res, '网点不存在', 404);
  sun_station_remove(id);
  sun_success(res, { id }, '网点已删除');
}

module.exports = {
  order_list,
  order_create,
  order_update,
  order_remove,
  carrier_list,
  carrier_create,
  carrier_update,
  carrier_remove,
  user_list,
  user_create,
  user_update,
  user_remove,
  station_list,
  station_create,
  station_update,
  station_remove
};
