/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 运费试算 + 多因子加权推荐（算法入口，前端「寄件页」实时调用）
 */

const { sun_success, sun_fail } = require('../utils/sun_response');
const { sun_carrier_all } = require('../models/sun_carrier_model');
const { sun_recommend } = require('../utils/sun_recommend');

// POST /api/sun_quote/calc  { weight, dest, urgent, fragile, keyword }
function calc(req, res) {
  const body = req.body || {};
  const weight = Number(body.weight);

  if (!Number.isFinite(weight) || weight <= 0) return sun_fail(res, '请输入正确的重量（kg）', 1);
  if (weight > 100) return sun_fail(res, '单件重量不能超过 100kg', 1);

  const need = {
    weight,
    dest: String(body.dest || '').trim(),
    urgent: Boolean(body.urgent),
    fragile: Boolean(body.fragile),
    keyword: String(body.keyword || '')
  };

  const carriers = sun_carrier_all();
  if (!carriers.length) return sun_fail(res, '暂无可用物流商数据', 1);

  const result = sun_recommend(carriers, need);
  sun_success(res, {
    need,
    weights: result.weights,
    relaxed: result.relaxed,
    message: result.message,
    list: result.list
  });
}

module.exports = { calc };
