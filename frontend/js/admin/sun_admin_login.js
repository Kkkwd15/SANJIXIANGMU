/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 管理端登录：验证码刷新、登录校验（必须为 admin 角色）、回跳后台首页
 */

(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  let captchaId = '';

  function setError(id, message) {
    const box = document.querySelector(`.sun_error_text[data-for="${id}"]`);
    if (box) box.textContent = message || '';
  }

  async function loadCaptcha() {
    const box = $('sun_admin_captcha_img');
    box.innerHTML = '<span class="sun_muted" style="font-size:0.625rem;display:block;line-height:2.25rem;text-align:center">加载中</span>';
    try {
      const data = await SUN.fetch('/sun_captcha');
      captchaId = data.id;
      box.innerHTML = data.svg;
    } catch (err) {
      box.innerHTML = '<span class="sun_muted" style="font-size:0.625rem;display:block;text-align:center">点击重试</span>';
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    loadCaptcha();
    $('sun_admin_captcha_img').addEventListener('click', loadCaptcha);

    // 已登录且是管理员则直接进入
    if (SUN.auth.isLogin() && SUN.auth.isAdmin()) {
      location.href = 'index.html';
      return;
    }

    $('sun_admin_login_form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const username = $('sun_admin_username').value.trim();
      const password = $('sun_admin_password').value;
      const code = $('sun_admin_captcha').value.trim();

      let ok = true;
      if (!username) {
        setError('sun_admin_username', '请输入用户名');
        ok = false;
      } else setError('sun_admin_username', '');
      if (password.length < 6) {
        setError('sun_admin_password', '密码至少 6 位');
        ok = false;
      } else setError('sun_admin_password', '');
      if (!code) {
        setError('sun_admin_captcha', '请输入验证码');
        ok = false;
      } else setError('sun_admin_captcha', '');
      if (!ok) return;

      const btn = $('sun_admin_login_btn');
      btn.disabled = true;
      btn.textContent = '登录中…';
      try {
        const data = await SUN.fetch('/sun_auth/login', {
          method: 'POST',
          body: { username, password, captcha_id: captchaId, captcha_code: code }
        });
        if (data.user.role !== 'admin') {
          SUN.toast('该账号不是管理员，无法进入后台');
          btn.disabled = false;
          btn.textContent = '登录管理端';
          loadCaptcha();
          return;
        }
        SUN.auth.save(data.token, data.user);
        SUN.toast('登录成功，正在进入管理端');
        const redirect = SUN.qs('redirect');
        setTimeout(() => {
          location.href = redirect ? decodeURIComponent(redirect) : 'index.html';
        }, 500);
      } catch (err) {
        SUN.toast(err.message);
        btn.disabled = false;
        btn.textContent = '登录管理端';
        loadCaptcha();
      }
    });
  });
})();
