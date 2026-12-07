/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 公共脚本：fetch 封装、登录态、401 拦截、图标、Toast、分页与格式化
 */

(function (window, document) {
  'use strict';

  const SUN_API = '/api';
  const SUN_IN_ADMIN = location.pathname.indexOf('/admin/') > -1;
  const SUN_ICON_BASE = SUN_IN_ADMIN ? '../images/sunning-icons.svg' : 'images/sunning-icons.svg';
  const SUN_LOGIN_PAGE = SUN_IN_ADMIN ? 'login.html' : 'login.html';

  /* ---------- 本地存储 ---------- */
  const sun_store = {
    get(key, def) {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : def;
      } catch (err) {
        return def;
      }
    },
    set(key, value) {
      localStorage.setItem(key, JSON.stringify(value));
    },
    del(key) {
      localStorage.removeItem(key);
    }
  };

  const sun_auth = {
    token() {
      return localStorage.getItem('sun_token') || '';
    },
    user() {
      return sun_store.get('sun_user', null);
    },
    save(token, user) {
      localStorage.setItem('sun_token', token);
      sun_store.set('sun_user', user || null);
    },
    clear() {
      localStorage.removeItem('sun_token');
      sun_store.del('sun_user');
    },
    isLogin() {
      return Boolean(localStorage.getItem('sun_token'));
    },
    isAdmin() {
      const user = sun_auth.user();
      return Boolean(user && user.role === 'admin');
    },
    /** 登录拦截：未登录跳转登录页并带回跳地址 */
    require(needAdmin) {
      if (!sun_auth.isLogin()) {
        location.href = `${SUN_IN_ADMIN ? 'login.html' : 'login.html'}?redirect=${encodeURIComponent(location.pathname + location.search)}`;
        return false;
      }
      if (needAdmin && !sun_auth.isAdmin()) {
        location.href = 'login.html?redirect=' + encodeURIComponent('/admin/index.html');
        return false;
      }
      return true;
    }
  };

  /* ---------- 请求封装 ---------- */
  async function sun_fetch(path, options = {}) {
    const url = path.indexOf('http') === 0 ? path : SUN_API + path;
    const headers = Object.assign({ 'Content-Type': 'application/json' }, options.headers || {});
    const token = sun_auth.token();
    if (token) headers.Authorization = 'Bearer ' + token;

    const resp = await fetch(url, {
      method: options.method || 'GET',
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
      signal: options.signal
    });

    let json = null;
    try {
      json = await resp.json();
    } catch (err) {
      throw new Error('服务返回格式异常');
    }

    if (json.code === 401) {
      sun_auth.clear();
      const back = encodeURIComponent(location.pathname + location.search);
      location.href = `login.html?redirect=${back}`;
      throw new Error('登录已过期');
    }
    if (json.code !== 0) throw new Error(json.message || '请求失败');
    return json.data;
  }

  /* ---------- 工具函数 ---------- */
  function sun_icon(name, cls) {
    return `<svg class="sun_ico ${cls || ''}" aria-hidden="true"><use href="${SUN_ICON_BASE}#sun-${name}"></use></svg>`;
  }

  function sun_escape(text) {
    return String(text === undefined || text === null ? '' : text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function sun_money(value) {
    const num = Number(value) || 0;
    return num % 1 === 0 ? String(num) : num.toFixed(2);
  }

  function sun_qs(name) {
    return new URLSearchParams(location.search).get(name) || '';
  }

  function sun_el(selector, root) {
    return (root || document).querySelector(selector);
  }

  function sun_els(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function sun_debounce(fn, delay = 300) {
    let timer = null;
    return function () {
      const args = arguments;
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delay);
    };
  }

  function sun_time_short(text) {
    return String(text || '').slice(5, 16);
  }

  /* ---------- Toast ---------- */
  let sun_toast_timer = null;
  function sun_toast(message) {
    let node = document.getElementById('sun_toast');
    if (!node) {
      node = document.createElement('div');
      node.id = 'sun_toast';
      node.className = 'sun_toast';
      document.body.appendChild(node);
    }
    node.textContent = message;
    requestAnimationFrame(() => node.classList.add('sun_toast_show'));
    clearTimeout(sun_toast_timer);
    sun_toast_timer = setTimeout(() => node.classList.remove('sun_toast_show'), 2200);
  }

  /* ---------- 顶栏滚动阴影 ---------- */
  function sun_init_scroll() {
    const bar = sun_el('.sun_topbar');
    if (!bar) return;
    const onScroll = () => bar.classList.toggle('sun_topbar_scrolled', window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- 分页渲染 ---------- */
  function sun_render_pager(container, page, total, size, onChange) {
    const pages = Math.max(1, Math.ceil(total / size));
    container.innerHTML = `
      <button data-page="${page - 1}" ${page <= 1 ? 'disabled' : ''}>上一页</button>
      <span>${page} / ${pages}</span>
      <button data-page="${page + 1}" ${page >= pages ? 'disabled' : ''}>下一页</button>`;
    sun_els('button', container).forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = Number(btn.dataset.page);
        if (target >= 1 && target <= pages) onChange(target);
      });
    });
  }

  /* ---------- 下拉/弹层通用 ---------- */
  function sun_open_sheet(sheet, mask) {
    if (mask) mask.classList.add('sun_sheet_mask_show');
    sheet.classList.add('sun_sheet_show');
    document.body.style.overflow = 'hidden';
  }

  function sun_close_sheet(sheet, mask) {
    if (mask) mask.classList.remove('sun_sheet_mask_show');
    sheet.classList.remove('sun_sheet_show');
    document.body.style.overflow = '';
  }

  /* ---------- 物流商卡片渲染（首页/列表/搜索共用） ---------- */
  function sun_render_carrier(c, opts = {}) {
    const weight = Number(opts.weight) > 0 ? Number(opts.weight) : 0;
    const price = weight
      ? Math.round((Number(c.base_price) + Math.max(0, weight - 1) * Number(c.price_per_kg)) * 100) / 100
      : Number(c.base_price);
    const logo = c.logo || 'box';
    const tags = (c.tags || []).slice(0, 3).map((t) => `<span class="sun_tag">${sun_escape(t)}</span>`).join('');
    const fragile = Number(c.fragile_support) === 1 ? '<span class="sun_tag sun_tag_green">支持保价</span>' : '';
    const word = weight ? '预估' : '首重';
    const href = opts.href || `detail.html?id=${c.id}`;
    return `
      <a class="sun_carrier" href="${href}">
        <div class="sun_carrier_top">
          <span class="sun_carrier_logo">${sun_icon(logo)}</span>
          <div>
            <div class="sun_carrier_name">${sun_escape(c.name)}
              <span class="sun_tag sun_tag_primary">${sun_escape(c.category)}</span>
            </div>
            <div class="sun_carrier_sub">${sun_escape((c.support_cities || []).slice(0, 3).join(' / ') || '全国')} 可达</div>
          </div>
          <div class="sun_carrier_price">
            <span class="sun_price"><small>¥</small>${sun_money(price)}</span>
            <span>${word}</span>
          </div>
        </div>
        <div class="sun_carrier_meta">
          <span>${sun_icon('clock')}${Number(c.delivery_days) <= 1 ? '次日达' : c.delivery_days + ' 天送达'}</span>
          <span>${sun_icon('star')}口碑 ${c.reputation}</span>
          <span>${sun_icon('box')}续重 ¥${sun_money(c.price_per_kg)}/kg</span>
        </div>
        <div class="sun_carrier_tags">${tags}${fragile}</div>
      </a>`;
  }

  /* ---------- PC 端统一导航与页脚 ---------- */
  const SUN_PC_NAV = [
    { file: 'index.html', name: '首页' },
    { file: 'list.html', name: '寄件服务' },
    { file: 'track.html', name: '物流查询' },
    { file: 'about.html#stations', name: '服务网点' },
    { file: 'about.html', name: '关于我们' }
  ];

  function sun_current_page() {
    return location.pathname.split('/').pop() || 'index.html';
  }

  function sun_build_pc_header() {
    const page = sun_current_page();
    const navHtml = SUN_PC_NAV.map((item) => {
      const active = item.file.split('#')[0] === page ? ' sun_pc_nav_active' : '';
      return `<a class="${active.trim()}" href="${item.file}">${item.name}</a>`;
    }).join('');
    const user = sun_auth.user();
    const authed = sun_auth.isLogin();
    const right = authed
      ? `<a class="sun_pc_user" href="profile.html">${sun_icon('user')}<span>${sun_escape(user && user.username ? user.username : '我的')}</span></a>
         <a class="sun_pc_admin" href="admin/index.html" target="_blank">管理端</a>`
      : `<a class="sun_pc_user" href="login.html">${sun_icon('user')}<span>登录 / 注册</span></a>
         <a class="sun_pc_btn" href="send.html">立即寄件</a>`;
    return `<header class="sun_pc_header">
      <div class="sun_pc_header_inner">
        <a class="sun_pc_logo" href="index.html">
          <img src="images/sun_logo.svg" alt="菜鸟物流">
          <b>菜鸟物流</b><span>PC 端</span>
        </a>
        <nav class="sun_pc_nav">${navHtml}</nav>
        <div class="sun_pc_header_right">
          <a class="sun_pc_search" href="search.html">${sun_icon('search')}<span>搜索服务 / 物流商</span></a>
          ${right}
        </div>
      </div>
    </header>`;
  }

  function sun_build_pc_footer() {
    return `<footer class="sun_pc_footer">
      <div class="sun_pc_footer_inner">
        <div class="sun_pc_footer_top">
          <div class="sun_pc_footer_brand">
            <b><img src="images/sun_logo.svg" alt="">菜鸟物流</b>
            <p>领先的电商物流服务平台，提供寄件、查件、智能选快递一站式服务。</p>
          </div>
          <div class="sun_pc_footer_col"><h4>寄件服务</h4>
            <a href="send.html">在线寄件</a><a href="list.html">物流商列表</a>
            <a href="search.html">服务搜索</a><a href="orders.html">我的订单</a></div>
          <div class="sun_pc_footer_col"><h4>查询服务</h4>
            <a href="track.html">物流轨迹查询</a><a href="about.html#stations">服务网点</a>
            <a href="about.html">帮助中心</a><a href="about.html">关于我们</a></div>
          <div class="sun_pc_footer_col"><h4>管理入口</h4>
            <a href="admin/index.html" target="_blank">后台管理端</a>
            <a href="profile.html">个人中心</a><a href="login.html">账号登录</a>
            <a href="register.html">免费注册</a></div>
        </div>
        <div class="sun_pc_footer_bottom">
          <p>菜鸟物流网站 · 高级网页设计 I 三级项目 · 孙宁 24001011016</p>
          <p>本页面为课程设计作品，数据仅用于演示，与菜鸟集团官方无关</p>
        </div>
      </div>
    </footer>`;
  }

  function sun_init_pc_layout() {
    if (SUN_IN_ADMIN) return;
    const page = sun_current_page();
    const root = sun_el('.sun_page');
    if (!root || sun_el('.sun_pc_header')) return;

    const isAuth = page === 'login.html' || page === 'register.html';
    root.insertAdjacentHTML('afterbegin', sun_build_pc_header());
    if (!isAuth) root.insertAdjacentHTML('beforeend', sun_build_pc_footer());
  }

  /* ---------- 导出 ---------- */
  window.SUN = {
    renderCarrier: sun_render_carrier,
    API: SUN_API,
    IN_ADMIN: SUN_IN_ADMIN,
    ICON_BASE: SUN_ICON_BASE,
    store: sun_store,
    auth: sun_auth,
    fetch: sun_fetch,
    icon: sun_icon,
    escape: sun_escape,
    money: sun_money,
    qs: sun_qs,
    el: sun_el,
    els: sun_els,
    debounce: sun_debounce,
    timeShort: sun_time_short,
    toast: sun_toast,
    initScroll: sun_init_scroll,
    renderPager: sun_render_pager,
    openSheet: sun_open_sheet,
    closeSheet: sun_close_sheet,
    LOGIN_PAGE: SUN_LOGIN_PAGE
  };

  document.addEventListener('DOMContentLoaded', () => {
    sun_init_pc_layout();
    sun_init_scroll();
  });
})(window, document);
