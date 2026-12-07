/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 分页参数解析与 LIKE 关键词包装
 */

function sun_parse_page(query = {}) {
  let page = parseInt(query.page, 10);
  let size = parseInt(query.size, 10);
  if (!Number.isFinite(page) || page < 1) page = 1;
  if (!Number.isFinite(size) || size < 1) size = 10;
  if (size > 50) size = 50;
  return { page, size, offset: (page - 1) * size };
}

function sun_like(kw) {
  const text = String(kw || '').trim();
  return text ? `%${text}%` : null;
}

module.exports = { sun_parse_page, sun_like };
