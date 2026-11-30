/**
 * 姓名：孙宁 | 学号：24001011016 |
 * 时间：2026-11-30 | 大模型：Auto
 *
 * 统一 JSON 响应格式辅助函数
 * 格式：{ "code": 0, "msg": "提示信息", "data": {...} }
 * code=0 表示成功，非 0 表示失败
 */

// 成功响应
function sun_success(res, data = null, msg = '操作成功') {
  res.json({ code: 0, msg, data });
}

// 失败响应
function sun_fail(res, msg = '操作失败', code = 1, httpStatus = 200) {
  res.status(httpStatus).json({ code, msg, data: null });
}

module.exports = { sun_success, sun_fail };
