/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 首页公告接口
 */

const { sun_success } = require('../utils/sun_response');
const { sun_notice_list } = require('../models/sun_notice_model');

// GET /api/sun_notice/list
function list(req, res) {
  sun_success(res, { list: sun_notice_list(6) });
}

module.exports = { list };
