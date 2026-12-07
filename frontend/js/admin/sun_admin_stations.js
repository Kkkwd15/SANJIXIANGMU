/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 网点管理脚本：列表、搜索、分页、新增、编辑、删除
 */

(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const state = { page: 1, size: 5, kw: '', total: 0 };

  function itemHtml(s) {
    return `
      <article class="sun_adm_item" data-id="${s.id}">
        <div class="sun_adm_item_head">
          <strong>${SUN.escape(s.name)}</strong>
          <span class="sun_tag sun_tag_primary">${SUN.escape(s.city)}</span>
          <span class="sun_tag ${Number(s.status) ? 'sun_tag_green' : ''}">${Number(s.status) ? '营业中' : '停业'}</span>
        </div>
        <div class="sun_adm_item_body">
          ${SUN.escape(s.district)} · ${SUN.escape(s.address)}<br>
          <span class="sun_muted">${SUN.escape(s.business_hours)} · ${SUN.escape(s.phone)}</span>
        </div>
        <div class="sun_adm_item_ops">
          <button class="sun_btn sun_btn_sm sun_btn_line" data-act="edit" type="button">编辑</button>
          <button class="sun_btn sun_btn_sm sun_btn_danger" data-act="del" type="button">删除</button>
        </div>
      </article>`;
  }

  async function load() {
    const box = $('sun_station_admin_list');
    box.innerHTML = '<div class="sun_skeleton"></div><div class="sun_skeleton"></div>';
    try {
      const params = new URLSearchParams({ page: state.page, size: state.size });
      if (state.kw) params.set('kw', state.kw);
      const data = await SUN.fetch('/sun_admin/stations?' + params.toString());
      $('sun_station_summary').textContent = `共 ${data.total} 个网点`;
      if (!data.list.length) {
        box.innerHTML = '<div class="sun_empty">没有符合条件的网点</div>';
        $('sun_station_admin_pager').innerHTML = '';
        return;
      }
      box.innerHTML = data.list.map(itemHtml).join('');
      SUN.els('.sun_adm_item', box).forEach((card) => {
        const item = data.list.find((s) => s.id === Number(card.dataset.id));
        card.querySelector('[data-act="edit"]').addEventListener('click', () => openEdit(item));
        card.querySelector('[data-act="del"]').addEventListener('click', () => remove(item));
      });
      SUN_ADMIN.bindPager('sun_station_admin_pager', state.page, data.total, state.size, (p) => {
        state.page = p;
        load();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    } catch (err) {
      box.innerHTML = `<div class="sun_empty">${SUN.escape(err.message)}</div>`;
    }
  }

  function formFields() {
    return [
      { name: 'name', label: '网点名称', required: true },
      { name: 'city', label: '所在城市', required: true },
      { name: 'district', label: '区县' },
      { name: 'address', label: '详细地址', required: true },
      { name: 'phone', label: '联系电话', required: true },
      { name: 'business_hours', label: '营业时间' },
      { name: 'lng', label: '经度', type: 'number', step: '0.0001' },
      { name: 'lat', label: '纬度', type: 'number', step: '0.0001' },
      { name: 'status', label: '状态', type: 'select', options: [{ value: 1, label: '营业中' }, { value: 0, label: '停业' }] }
    ];
  }

  function openEdit(item) {
    SUN_ADMIN.openForm({
      title: '编辑 · ' + item.name,
      values: item,
      fields: formFields(),
      onSubmit: async (payload) => {
        await SUN.fetch('/sun_admin/stations/' + item.id, { method: 'PUT', body: payload });
        SUN.toast('网点已更新');
        load();
      }
    });
  }

  function openCreate() {
    SUN_ADMIN.openForm({
      title: '新增网点',
      values: { city: '大连', business_hours: '08:00-20:00', status: 1 },
      fields: formFields(),
      onSubmit: async (payload) => {
        await SUN.fetch('/sun_admin/stations', { method: 'POST', body: payload });
        SUN.toast('网点已新增');
        load();
      }
    });
  }

  function remove(item) {
    SUN_ADMIN.confirmDelete(`确定删除网点「${item.name}」？`, async () => {
      try {
        await SUN.fetch('/sun_admin/stations/' + item.id, { method: 'DELETE' });
        SUN.toast('已删除');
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
    $('sun_station_search').addEventListener('click', () => {
      state.kw = $('sun_station_kw').value.trim();
      state.page = 1;
      load();
    });
    $('sun_station_kw').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') $('sun_station_search').click();
    });
    $('sun_station_add').addEventListener('click', openCreate);
  });
})();
