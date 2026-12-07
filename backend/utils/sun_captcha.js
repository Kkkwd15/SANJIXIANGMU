/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 图形验证码：服务端生成 4 位字符并渲染 SVG，前端点击刷新
 * 验证码保存在内存 Map 中（5 分钟有效，一次性使用）
 */

const crypto = require('crypto');

const SUN_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXY23456789';
const sun_store = new Map();

function sun_random_code(len = 4) {
  let code = '';
  for (let i = 0; i < len; i++) {
    code += SUN_CHARS[crypto.randomInt(0, SUN_CHARS.length)];
  }
  return code;
}

/** 生成 SVG 图片（含干扰线与旋转字符） */
function sun_render_svg(code) {
  const width = 120;
  const height = 44;
  const colors = ['#F26522', '#1F2937', '#0EA5A4', '#F59E0B'];
  let chars = '';
  code.split('').forEach((c, i) => {
    const rotate = crypto.randomInt(-18, 18);
    const y = 30 + crypto.randomInt(-3, 3);
    chars += `<text x="${16 + i * 24}" y="${y}" font-size="24" font-family="Verdana, sans-serif" font-weight="700"
      fill="${colors[i % colors.length]}" transform="rotate(${rotate} ${16 + i * 24} 24)">${c}</text>`;
  });
  let lines = '';
  for (let i = 0; i < 4; i++) {
    lines += `<line x1="${crypto.randomInt(0, width)}" y1="${crypto.randomInt(0, height)}"
      x2="${crypto.randomInt(0, width)}" y2="${crypto.randomInt(0, height)}"
      stroke="${colors[i % colors.length]}" stroke-opacity="0.35" stroke-width="1"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <rect width="100%" height="100%" fill="#F8FAFC"/>
    ${lines}${chars}
  </svg>`;
}

function sun_create_captcha() {
  const code = sun_random_code();
  const id = crypto.randomUUID();
  sun_store.set(id, { code: code.toUpperCase(), exp: Date.now() + 5 * 60 * 1000 });
  // 清理过期
  const now = Date.now();
  for (const [key, val] of sun_store) {
    if (val.exp < now) sun_store.delete(key);
  }
  return { id, svg: sun_render_svg(code) };
}

function sun_check_captcha(id, input) {
  const item = sun_store.get(String(id || ''));
  if (!item) return false;
  sun_store.delete(String(id)); // 一次性
  if (item.exp < Date.now()) return false;
  return item.code === String(input || '').trim().toUpperCase();
}

module.exports = { sun_create_captcha, sun_check_captcha };
