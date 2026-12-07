/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 个人中心脚本：用户信息、订单统计、管理端入口鉴权、退出登录
 */

(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  function renderLogout(login) {
    const nameBox = $('sun_profile_name');
    const subBox = $('sun_profile_sub');
    const loginBtn = $('sun_profile_login');
    const avatar = $('sun_profile_avatar');
    const adminState = $('sun_admin_state');

    if (login) {
      const user = SUN.auth.user() || {};
      nameBox.textContent = user.username || '菜鸟用户';
      subBox.textContent = (user.role === 'admin' ? '管理员账号' : '普通用户') + ' · ' + (user.phone || '未绑定手机号');
      loginBtn.textContent = user.role === 'admin' ? '管理端' : '账号设置';
      loginBtn.setAttribute('href', user.role === 'admin' ? 'admin/index.html' : 'about.html');
      avatar.src = user.avatar && user.avatar.indexOf('images/') === 0 ? user.avatar : 'images/sun_avatar.svg';
      adminState.textContent = user.role === 'admin' ? '可进入' : '需管理员';
    } else {
      nameBox.textContent = '未登录';
      subBox.textContent = '登录后查看订单与收藏';
      loginBtn.textContent = '登录 / 注册';
      loginBtn.setAttribute('href', 'login.html');
      avatar.src = 'images/sun_avatar.svg';
      adminState.textContent = '需管理员';
    }
  }

  async function loadStats() {
    if (!SUN.auth.isLogin()) {
      $('sun_profile_pending').textContent = '0';
      $('sun_profile_transit').textContent = '0';
      $('sun_profile_done').textContent = '0';
      return;
    }
    try {
      const data = await SUN.fetch('/sun_orders/my?page=1&size=1');
      const stats = data.stats || {};
      $('sun_profile_pending').textContent = stats['待揽收'] || 0;
      $('sun_profile_transit').textContent = stats['运输中'] || 0;
      $('sun_profile_done').textContent = stats['已签收'] || 0;
    } catch (err) {
      SUN.toast('订单统计加载失败');
    }
  }

  function initAdminEntry() {
    $('sun_admin_url').textContent = location.origin + '/admin/index.html';
    $('sun_admin_entry').addEventListener('click', (e) => {
      e.preventDefault();
      if (SUN.auth.isLogin() && SUN.auth.isAdmin()) {
        location.href = 'admin/index.html';
      } else {
        SUN.toast('请使用管理员账号登录');
        setTimeout(() => {
          location.href = 'admin/login.html?redirect=' + encodeURIComponent('/admin/index.html');
        }, 700);
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderLogout(SUN.auth.isLogin());
    loadStats();
    initAdminEntry();

    $('sun_profile_fav').textContent = (SUN.store.get('sun_favorites', []) || []).length + ' 项';

    $('sun_profile_logout').addEventListener('click', () => {
      if (!SUN.auth.isLogin()) {
        SUN.toast('当前未登录');
        return;
      }
      SUN.auth.clear();
      SUN.toast('已退出登录');
      setTimeout(() => location.reload(), 600);
    });
  });
})();
