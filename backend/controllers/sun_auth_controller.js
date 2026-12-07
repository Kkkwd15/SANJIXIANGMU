/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 认证接口：注册 / 登录（图形验证码）/ 当前登录用户
 */

const { sun_success, sun_fail, sun_now } = require('../utils/sun_response');
const { sun_check_register } = require('../utils/sun_validate');
const { sun_make_salt, sun_hash_password, sun_verify_password } = require('../utils/sun_password');
const { sun_sign } = require('../utils/sun_token');
const { sun_check_captcha } = require('../utils/sun_captcha');
const {
  sun_user_find_by_username,
  sun_user_find_by_phone,
  sun_user_find,
  sun_user_create
} = require('../models/sun_user_model');

// POST /api/sun_auth/register
function register(req, res) {
  const { username, password, phone, email = '' } = req.body || {};
  const msg = sun_check_register({ username, password, phone, email });
  if (msg) return sun_fail(res, msg, 1);

  if (sun_user_find_by_username(String(username).trim())) return sun_fail(res, '该用户名已被注册', 1);
  if (sun_user_find_by_phone(String(phone).trim())) return sun_fail(res, '该手机号已被注册', 1);

  const salt = sun_make_salt();
  const id = sun_user_create({
    username: String(username).trim(),
    password_hash: sun_hash_password(password, salt),
    salt,
    phone: String(phone).trim(),
    email: String(email).trim(),
    role: 'user',
    created_at: sun_now()
  });

  sun_success(res, { id }, '注册成功，请登录');
}

// POST /api/sun_auth/login  { username, password, captcha_id, captcha_code }
function login(req, res) {
  const { username, password, captcha_id, captcha_code } = req.body || {};
  if (!username || !password) return sun_fail(res, '请输入用户名和密码', 1);

  if (!sun_check_captcha(captcha_id, captcha_code)) return sun_fail(res, '图形验证码错误或已过期', 1);

  const user = sun_user_find_by_username(String(username).trim());
  if (!user) return sun_fail(res, '用户名或密码错误', 1);
  if (!sun_verify_password(password, user.salt, user.password_hash)) return sun_fail(res, '用户名或密码错误', 1);
  if (Number(user.status) !== 1) return sun_fail(res, '该账号已被禁用，请联系客服', 1);

  const token = sun_sign({ id: user.id, username: user.username, role: user.role });
  sun_success(
    res,
    {
      token,
      user: {
        id: user.id,
        username: user.username,
        phone: user.phone,
        email: user.email,
        avatar: user.avatar,
        role: user.role
      }
    },
    '登录成功'
  );
}

// GET /api/sun_auth/me
function me(req, res) {
  const user = sun_user_find(req.sun_user.id);
  if (!user) return sun_fail(res, '用户不存在', 401);
  if (Number(user.status) !== 1) return sun_fail(res, '该账号已被禁用', 403);
  sun_success(res, { user });
}

module.exports = { register, login, me };
