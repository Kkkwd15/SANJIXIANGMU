/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 登录 / 注册脚本：正则校验、密码强度、图形验证码刷新、登录态保存与回跳
 */

(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  let captchaId = '';

  function setError(id, message) {
    const box = document.querySelector(`.sun_error_text[data-for="${id}"]`);
    if (box) box.textContent = message || '';
    const field = $(id) ? $(id).closest('.sun_auth_field') : null;
    if (field) field.classList.toggle('sun_auth_field_err', Boolean(message));
  }

  /* ---------------- 图形验证码 ---------------- */
  async function loadCaptcha() {
    const box = $('sun_login_captcha_img');
    if (!box) return;
    box.innerHTML = '<span class="sun_muted" style="font-size:0.625rem;line-height:2.25rem;text-align:center;display:block">加载中</span>';
    try {
      const data = await SUN.fetch('/sun_captcha');
      captchaId = data.id;
      box.innerHTML = data.svg;
    } catch (err) {
      box.innerHTML = '<span class="sun_muted" style="font-size:0.625rem">点击重试</span>';
    }
  }

  /* ---------------- 登录 ---------------- */
  function initLogin() {
    loadCaptcha();
    $('sun_login_captcha_img').addEventListener('click', loadCaptcha);

    $('sun_login_eye').addEventListener('click', () => {
      const input = $('sun_login_password');
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      $('sun_login_eye').textContent = show ? '隐藏' : '显示';
    });

    $('sun_login_form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const username = $('sun_login_username').value.trim();
      const password = $('sun_login_password').value;
      const code = $('sun_login_captcha').value.trim();

      let ok = true;
      if (!/^[a-zA-Z][a-zA-Z0-9_]{3,15}$/.test(username)) {
        setError('sun_login_username', '用户名需字母开头，4-16 位');
        ok = false;
      } else setError('sun_login_username', '');
      if (!/^[a-zA-Z0-9_@.]{6,20}$/.test(password)) {
        setError('sun_login_password', '密码需 6-20 位字母/数字');
        ok = false;
      } else setError('sun_login_password', '');
      if (!code) {
        setError('sun_login_captcha', '请输入图形验证码');
        ok = false;
      } else setError('sun_login_captcha', '');
      if (!ok) return;

      const btn = $('sun_login_submit');
      btn.disabled = true;
      btn.textContent = '登录中…';
      try {
        const data = await SUN.fetch('/sun_auth/login', {
          method: 'POST',
          body: { username, password, captcha_id: captchaId, captcha_code: code }
        });
        SUN.auth.save(data.token, data.user);
        SUN.toast(`欢迎回来，${data.user.username}`);
        const redirect = SUN.qs('redirect');
        setTimeout(() => {
          if (redirect) location.href = decodeURIComponent(redirect);
          else if (data.user.role === 'admin') location.href = 'admin/index.html';
          else location.href = 'index.html';
        }, 600);
      } catch (err) {
        SUN.toast(err.message);
        setError('sun_login_captcha', err.message.indexOf('验证码') > -1 ? err.message : '');
        btn.disabled = false;
        btn.textContent = '登录';
        loadCaptcha();
      }
    });
  }

  /* ---------------- 注册 ---------------- */
  function initRegister() {
    const pwd = $('sun_reg_password');
    const strengthBars = SUN.els('#sun_reg_strength i');

    pwd.addEventListener('input', () => {
      const value = pwd.value;
      let level = 0;
      if (value.length >= 6) level++;
      if (value.length >= 10 && /[a-zA-Z]/.test(value) && /\d/.test(value)) level++;
      if (/[^a-zA-Z0-9]/.test(value) && value.length >= 8) level++;
      strengthBars.forEach((bar, i) => {
        bar.className = i < level ? 'sun_on_' + level : '';
      });
    });

    $('sun_reg_form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const username = $('sun_reg_username').value.trim();
      const phone = $('sun_reg_phone').value.trim();
      const password = pwd.value;
      const confirm = $('sun_reg_confirm').value;
      const email = $('sun_reg_email').value.trim();

      let ok = true;
      if (!/^[a-zA-Z][a-zA-Z0-9_]{3,15}$/.test(username)) {
        setError('sun_reg_username', '用户名需字母开头，4-16 位');
        ok = false;
      } else setError('sun_reg_username', '');
      if (!/^1[3-9]\d{9}$/.test(phone)) {
        setError('sun_reg_phone', '请输入正确的手机号');
        ok = false;
      } else setError('sun_reg_phone', '');
      if (!/^[a-zA-Z0-9_@.]{6,20}$/.test(password)) {
        setError('sun_reg_confirm', '密码需 6-20 位字母/数字/_ @ .');
        ok = false;
      } else if (password !== confirm) {
        setError('sun_reg_confirm', '两次输入的密码不一致');
        ok = false;
      } else setError('sun_reg_confirm', '');
      if (email && !/^[\w.-]+@[\w-]+(\.[\w-]+)+$/.test(email)) {
        setError('sun_reg_email', '邮箱格式不正确');
        ok = false;
      } else setError('sun_reg_email', '');
      if (!ok) return;

      if (!$('sun_reg_agree').checked) {
        SUN.toast('请先勾选同意《服务协议》');
        return;
      }

      const btn = $('sun_reg_submit');
      btn.disabled = true;
      btn.textContent = '注册中…';
      try {
        await SUN.fetch('/sun_auth/register', {
          method: 'POST',
          body: { username, phone, password, email }
        });
        SUN.toast('注册成功，即将跳转登录');
        setTimeout(() => {
          location.href = 'login.html?registered=1';
        }, 900);
      } catch (err) {
        SUN.toast(err.message);
        btn.disabled = false;
        btn.textContent = '注册';
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    if ($('sun_login_form')) initLogin();
    if ($('sun_reg_form')) initRegister();
    if (SUN.qs('registered')) SUN.toast('注册成功，请使用新账号登录');
    if (SUN.qs('redirect')) SUN.toast('登录后可继续操作');
  });
})();
