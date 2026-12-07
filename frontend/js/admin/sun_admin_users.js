/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 用户管理脚本：列表、搜索、分页、新增、编辑、删除
 */

(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const state = { page: 1, size: 5, kw: '', total: 0 };

  function itemHtml(u) {
    return `
      <article class="sun_adm_item" data-id="${u.id}">
        <div class="sun_adm_item_head">
          <strong>${SUN.escape(u.username)}</strong>
          <span class="sun_tag ${u.role === 'admin' ? 'sun_tag_primary' : ''}">${u.role === 'admin' ? '管理员' : '普通用户'}</span>
          <span class="sun_tag ${Number(u.status) ? 'sun_tag_green' : ''}">${Number(u.status) ? '正常' : '已禁用'}</span>
        </div>
        <div class="sun_adm_item_body">
          ${SUN.escape(u.phone)} ${u.email ? '· ' + SUN.escape(u.email) : ''}<br>
          <span class="sun_muted">注册于 ${SUN.escape(u.created_at)}</span>
        </div>
        <div class="sun_adm_item_ops">
          <button class="sun_btn sun_btn_sm sun_btn_line" data-act="edit" type="button">编辑</button>
          <button class="sun_btn sun_btn_sm sun_btn_danger" data-act="del" type="button">删除</button>
        </div>
      </article>`;
  }

  async function load() {
    const box = $('sun_user_admin_list');
    box.innerHTML = '<div class="sun_skeleton"></div><div class="sun_skeleton"></div>';
    try {
      const params = new URLSearchParams({ page: state.page, size: state.size });
      if (state.kw) params.set('kw', state.kw);
      const data = await SUN.fetch('/sun_admin/users?' + params.toString());
      $('sun_user_summary').textContent = `共 ${data.total} 位用户`;
      if (!data.list.length) {
        box.innerHTML = '<div class="sun_empty">没有符合条件的用户</div>';
        $('sun_user_admin_pager').innerHTML = '';
        return;
      }
      box.innerHTML = data.list.map(itemHtml).join('');
      SUN.els('.sun_adm_item', box).forEach((card) => {
        const user = data.list.find((u) => u.id === Number(card.dataset.id));
        card.querySelector('[data-act="edit"]').addEventListener('click', () => openEdit(user));
        card.querySelector('[data-act="del"]').addEventListener('click', () => remove(user));
      });
      SUN_ADMIN.bindPager('sun_user_admin_pager', state.page, data.total, state.size, (p) => {
        state.page = p;
        load();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    } catch (err) {
      box.innerHTML = `<div class="sun_empty">${SUN.escape(err.message)}</div>`;
    }
  }

  function openEdit(user) {
    SUN_ADMIN.openForm({
      title: '编辑用户 · ' + user.username,
      values: user,
      fields: [
        { name: 'phone', label: '手机号', required: true },
        { name: 'email', label: '邮箱' },
        { name: 'role', label: '角色', type: 'select', options: [{ value: 'user', label: '普通用户' }, { value: 'admin', label: '管理员' }] },
        { name: 'status', label: '状态', type: 'select', options: [{ value: 1, label: '正常' }, { value: 0, label: '禁用' }] }
      ],
      onSubmit: async (payload) => {
        await SUN.fetch('/sun_admin/users/' + user.id, { method: 'PUT', body: payload });
        SUN.toast('用户已更新');
        load();
      }
    });
  }

  function openCreate() {
    SUN_ADMIN.openForm({
      title: '新增用户',
      values: { role: 'user', password: '123456' },
      fields: [
        { name: 'username', label: '用户名（字母开头 4-16 位）', required: true },
        { name: 'phone', label: '手机号', required: true },
        { name: 'email', label: '邮箱' },
        { name: 'password', label: '初始密码（默认 123456）' },
        { name: 'role', label: '角色', type: 'select', options: [{ value: 'user', label: '普通用户' }, { value: 'admin', label: '管理员' }] }
      ],
      onSubmit: async (payload) => {
        await SUN.fetch('/sun_admin/users', { method: 'POST', body: payload });
        SUN.toast('用户已创建，初始密码 123456');
        load();
      }
    });
  }

  function remove(user) {
    SUN_ADMIN.confirmDelete(`确定删除用户「${user.username}」？`, async () => {
      try {
        await SUN.fetch('/sun_admin/users/' + user.id, { method: 'DELETE' });
        SUN.toast('用户已删除');
        load();
      } catch (err) {
        SUN.toast(err.message);
      }
    });
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const ok = await SUN_ADMIN.init();
    if (!ok) return;
    load();
    $('sun_user_search').addEventListener('click', () => {
      state.kw = $('sun_user_kw').value.trim();
      state.page = 1;
      load();
    });
    $('sun_user_kw').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') $('sun_user_search').click();
    });
    $('sun_user_add').addEventListener('click', openCreate);
  });
})();
