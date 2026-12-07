/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 图形验证码接口（高阶功能：登录防机器人）
 */

const { sun_success } = require('../utils/sun_response');
const { sun_create_captcha } = require('../utils/sun_captcha');

// GET /api/sun_captcha
function create(req, res) {
  const { id, svg } = sun_create_captcha();
  sun_success(res, { id, svg });
}

module.exports = { create };
