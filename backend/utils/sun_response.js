/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 统一响应格式：{ code, message, data }
 * code = 0 成功；401 未登录；403 无权限；404 不存在；1 业务失败
 */

function sun_success(res, data = null, message = 'ok') {
  res.json({ code: 0, message, data });
}

function sun_fail(res, message = '操作失败', code = 1, httpStatus = 200) {
  const status = code === 401 ? 401 : code === 403 ? 403 : code === 404 ? 404 : httpStatus;
  res.status(status).json({ code, message, data: null });
}

/** 分页响应体 */
function sun_page_data(list, total, page, size) {
  return { total, page, size, list };
}

/** 统一时间格式 YYYY-MM-DD HH:mm:ss */
function sun_now() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

module.exports = { sun_success, sun_fail, sun_page_data, sun_now };
