/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 物流商接口：列表 / 详情 / 搜索
 */

const { sun_success, sun_fail, sun_page_data } = require('../utils/sun_response');
const { sun_parse_page } = require('../utils/sun_paginate');
const {
  sun_carrier_list,
  sun_carrier_find,
  sun_carrier_related
} = require('../models/sun_carrier_model');

// GET /api/sun_carriers/list?page=1&size=10&category=&sort=&kw=
function list(req, res) {
  const { page, size, offset } = sun_parse_page(req.query);
  const { category = '', sort = 'default', kw = '' } = req.query;
  const { list: rows, total } = sun_carrier_list({ offset, size, category, sort, kw });
  sun_success(res, sun_page_data(rows, total, page, size));
}

// GET /api/sun_carriers/detail?id=1
function detail(req, res) {
  const id = Number(req.query.id);
  if (!id) return sun_fail(res, '缺少参数 id', 1);
  const carrier = sun_carrier_find(id);
  if (!carrier) return sun_fail(res, '物流商不存在', 404);
  const related = sun_carrier_related(id, carrier.category, 3);
  sun_success(res, { carrier, related });
}

// GET /api/sun_carriers/search?kw=顺丰&page=1&size=10
function search(req, res) {
  const kw = String(req.query.kw || '').trim();
  const { page, size, offset } = sun_parse_page(req.query);
  if (!kw) return sun_success(res, sun_page_data([], 0, page, size));
  const { list: rows, total } = sun_carrier_list({ offset, size, kw });
  sun_success(res, sun_page_data(rows, total, page, size));
}

module.exports = { list, detail, search };
