/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 服务端表单校验（与前端校验规则保持一致）
 */

const sun_rules = {
  username: /^[a-zA-Z][a-zA-Z0-9_]{3,15}$/,
  password: /^[a-zA-Z0-9_@.]{6,20}$/,
  phone: /^1[3-9]\d{9}$/,
  email: /^[\w.-]+@[\w-]+(\.[\w-]+)+$/,
  weight: /^\d+(\.\d{1,2})?$/
};

function sun_check_register({ username, password, phone, email }) {
  if (!sun_rules.username.test(String(username || ''))) {
    return '用户名需以字母开头，4-16 位字母/数字/下划线';
  }
  if (!sun_rules.password.test(String(password || ''))) {
    return '密码需 6-20 位字母、数字或 _ @ .';
  }
  if (!sun_rules.phone.test(String(phone || ''))) {
    return '请输入正确的 11 位手机号';
  }
  if (email && !sun_rules.email.test(String(email))) {
    return '邮箱格式不正确';
  }
  return null;
}

module.exports = { sun_rules, sun_check_register };
