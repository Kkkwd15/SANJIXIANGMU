/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 服务网点接口
 */

const { sun_success, sun_page_data } = require('../utils/sun_response');
const { sun_parse_page } = require('../utils/sun_paginate');
const { sun_station_list } = require('../models/sun_station_model');

// GET /api/sun_stations/list?city=大连&page=1&size=10&kw=
function list(req, res) {
  const { page, size, offset } = sun_parse_page(req.query);
  const city = String(req.query.city || '');
  const kw = String(req.query.kw || '');
  const { list: rows, total } = sun_station_list({ offset, size, city, kw });
  sun_success(res, sun_page_data(rows, total, page, size));
}

module.exports = { list };
