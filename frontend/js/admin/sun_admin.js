/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 管理端公共脚本：登录拦截、导航渲染、表单抽屉、分页、删除确认
 */

(function () {
  'use strict';

  const NAV = [
    { file: 'index.html', name: '仪表盘' },
    { file: 'orders.html', name: '订单管理' },
    { file: 'carriers.html', name: '物流商管理' },
    { file: 'users.html', name: '用户管理' },
    { file: 'stations.html', name: '网点管理' }
  ];

  function currentFile() {
    return location.pathname.split('/').pop() || 'index.html';
  }

  function renderNav() {
    const box = document.getElementById('sun_admin_nav');
    if (!box) return;
    const active = currentFile();
    box.innerHTML = NAV.map((item) => {
      const cls = item.file === active ? 'sun_admin_nav_active' : '';
      return `<a class="${cls}" href="${item.file}">${item.name}</a>`;
    }).join('') + '<a href="../index.html">返回前台</a>';
  }

  async function guard() {
    if (!SUN.auth.isLogin()) {
      location.href = 'login.html?redirect=' + encodeURIComponent('/admin/index.html');
      return false;
    }
    if (!SUN.auth.isAdmin()) {
      location.href = 'login.html?redirect=' + encodeURIComponent(location.pathname);
      return false;
    }
    try {
      const data = await SUN.fetch('/sun_auth/me');
      if (data.user.role !== 'admin') {
        SUN.auth.clear();
        location.href = 'login.html';
        return false;
      }
      const badge = document.getElementById('sun_admin_user');
      if (badge) badge.textContent = data.user.username;
      return true;
    } catch (err) {
      return false;
    }
  }

  /* ---------------- 表单抽屉 ---------------- */
  function openForm(config) {
    const drawer = document.getElementById('sun_drawer');
    const mask = document.getElementById('sun_drawer_mask');
    const form = document.getElementById('sun_drawer_form');
    const title = document.getElementById('sun_drawer_title');
    if (!drawer || !form) return;

    title.textContent = config.title || '编辑';
    const values = config.values || {};

    form.innerHTML = (config.fields || []).map((field) => {
      const value = values[field.name] === undefined || values[field.name] === null ? '' : values[field.name];
      const id = 'sun_field_' + field.name;
      let control = '';
      if (field.type === 'select') {
        control = `<select class="sun_select" id="${id}" name="${field.name}">
            ${(field.options || []).map((opt) => {
              const val = typeof opt === 'object' ? opt.value : opt;
              const label = typeof opt === 'object' ? opt.label : opt;
              return `<option value="${val}" ${String(val) === String(value) ? 'selected' : ''}>${label}</option>`;
            }).join('')}
          </select>`;
      } else if (field.type === 'textarea') {
        control = `<textarea class="sun_textarea" id="${id}" name="${field.name}" maxlength="120"
          placeholder="${field.placeholder || ''}">${SUN.escape(value)}</textarea>`;
      } else {
        control = `<input class="sun_input" id="${id}" name="${field.name}" type="${field.type || 'text'}"
          value="${SUN.escape(value)}" placeholder="${field.placeholder || ''}"
          ${field.step ? 'step="' + field.step + '"' : ''} ${field.min !== undefined ? 'min="' + field.min + '"' : ''}>`;
      }
      return `<div class="sun_form_group">
          <label class="sun_form_label" for="${id}">${field.label}${field.required ? ' *' : ''}</label>
          ${control}
          <span class="sun_error_text" data-for="${id}"></span>
        </div>`;
    }).join('');

    drawer.classList.add('sun_drawer_show');
    mask.classList.add('sun_drawer_mask_show');
    document.body.style.overflow = 'hidden';
    config.onSubmit = config.onSubmit || (() => {});

    form.onsubmit = async (e) => {
      e.preventDefault();
      const payload = {};
      (config.fields || []).forEach((field) => {
        const node = form.querySelector(`[name="${field.name}"]`);
        let value = node ? node.value.trim() : '';
        if (field.type === 'number') value = Number(value);
        payload[field.name] = value;
        const errBox = form.querySelector(`.sun_error_text[data-for="${node ? node.id : ''}"]`);
        if (errBox) errBox.textContent = field.required && (value === '' || Number.isNaN(value)) ? '该项必填' : '';
      });
      const submitBtn = document.getElementById('sun_drawer_submit');
      submitBtn.disabled = true;
      submitBtn.textContent = '保存中…';
      try {
        await config.onSubmit(payload);
        closeForm();
      } catch (err) {
        SUN.toast(err.message);
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = '保存';
      }
    };
  }

  function closeForm() {
    document.getElementById('sun_drawer').classList.remove('sun_drawer_show');
    document.getElementById('sun_drawer_mask').classList.remove('sun_drawer_mask_show');
    document.body.style.overflow = '';
  }

  /** 生成带搜索、分页的列表页公共分页器 */
  function bindPager(id, page, total, size, onChange) {
    const box = document.getElementById(id);
    if (!box) return;
    SUN.renderPager(box, page, total, size, onChange);
  }

  function confirmDelete(text, onOk) {
    if (window.confirm(text || '确定删除该记录？删除后不可恢复')) onOk();
  }

  function initCommon() {
    renderNav();
    const closeBtn = document.getElementById('sun_drawer_close');
    const cancelBtn = document.getElementById('sun_drawer_cancel');
    const mask = document.getElementById('sun_drawer_mask');
    if (closeBtn) closeBtn.addEventListener('click', closeForm);
    if (cancelBtn) cancelBtn.addEventListener('click', closeForm);
    if (mask) mask.addEventListener('click', closeForm);
    const submit = document.getElementById('sun_drawer_submit');
    if (submit) submit.addEventListener('click', () => {
      const form = document.getElementById('sun_drawer_form');
      if (form) form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit'));
    });
  }

  window.SUN_ADMIN = {
    init: async function () {
      const ok = await guard();
      if (!ok) return false;
      initCommon();
      return true;
    },
    openForm,
    closeForm,
    bindPager,
    confirmDelete
  };
})();
