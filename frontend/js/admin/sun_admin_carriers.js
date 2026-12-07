/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 物流商管理脚本：列表、搜索、分页、新增、编辑、删除
 */

(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const state = { page: 1, size: 5, kw: '', total: 0 };

  function itemHtml(c) {
    return `
      <article class="sun_adm_item" data-id="${c.id}">
        <div class="sun_adm_item_head">
          <strong>${SUN.escape(c.name)}</strong>
          <span class="sun_tag sun_tag_primary">${SUN.escape(c.category)}</span>
          <span class="sun_tag ${Number(c.status) ? 'sun_tag_green' : ''}">${Number(c.status) ? '启用' : '停用'}</span>
        </div>
        <div class="sun_adm_item_body">
          编码 <b>${SUN.escape(c.code)}</b> · 首重 <b>¥${SUN.money(c.base_price)}</b> · 续重 ¥${SUN.money(c.price_per_kg)}/kg<br>
          ${Number(c.delivery_days) <= 1 ? '次日达' : c.delivery_days + ' 天'} · 口碑 ${c.reputation} ·
          ${Number(c.fragile_support) ? '支持保价' : '不支持保价'}<br>
          <span class="sun_muted">${SUN.escape((c.tags || []).join(' / '))}</span>
        </div>
        <div class="sun_adm_item_ops">
          <button class="sun_btn sun_btn_sm sun_btn_line" data-act="edit" type="button">编辑</button>
          <button class="sun_btn sun_btn_sm sun_btn_danger" data-act="del" type="button">删除</button>
        </div>
      </article>`;
  }

  async function load() {
    const box = $('sun_carrier_admin_list');
    box.innerHTML = '<div class="sun_skeleton"></div><div class="sun_skeleton"></div>';
    try {
      const params = new URLSearchParams({ page: state.page, size: state.size });
      if (state.kw) params.set('kw', state.kw);
      const data = await SUN.fetch('/sun_admin/carriers?' + params.toString());
      $('sun_carrier_summary').textContent = `共 ${data.total} 家物流商`;
      if (!data.list.length) {
        box.innerHTML = '<div class="sun_empty">没有符合条件的物流商</div>';
        $('sun_carrier_admin_pager').innerHTML = '';
        return;
      }
      box.innerHTML = data.list.map(itemHtml).join('');
      SUN.els('.sun_adm_item', box).forEach((card) => {
        const item = data.list.find((c) => c.id === Number(card.dataset.id));
        card.querySelector('[data-act="edit"]').addEventListener('click', () => openEdit(item));
        card.querySelector('[data-act="del"]').addEventListener('click', () => remove(item));
      });
      SUN_ADMIN.bindPager('sun_carrier_admin_pager', state.page, data.total, state.size, (p) => {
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
      { name: 'name', label: '物流商名称', required: true },
      { name: 'code', label: '编码（2-10 位小写字母）', required: true },
      { name: 'category', label: '分类', type: 'select', options: ['经济', '特快', '大件'] },
      { name: 'base_price', label: '首重价（元）', type: 'number', step: '0.01', min: 0, required: true },
      { name: 'price_per_kg', label: '续重单价（元/kg）', type: 'number', step: '0.01', min: 0, required: true },
      { name: 'delivery_days', label: '承诺时效（天）', type: 'number', min: 1, required: true },
      { name: 'reputation', label: '口碑评分（0-5）', type: 'number', step: '0.1', min: 0, required: true },
      { name: 'fragile_support', label: '易碎品保价', type: 'select', options: [{ value: 1, label: '支持' }, { value: 0, label: '不支持' }] },
      { name: 'support_cities', label: '覆盖城市（逗号分隔或“全国”）' },
      { name: 'tags', label: '标签（逗号分隔）' },
      { name: 'intro', label: '服务介绍', type: 'textarea' },
      { name: 'status', label: '状态', type: 'select', options: [{ value: 1, label: '启用' }, { value: 0, label: '停用' }] },
      { name: 'sort', label: '排序值', type: 'number', min: 1 }
    ];
  }

  function openEdit(item) {
    SUN_ADMIN.openForm({
      title: '编辑 · ' + item.name,
      values: Object.assign({}, item, { support_cities: (item.support_cities || []).join(','), tags: (item.tags || []).join(',') }),
      fields: formFields(),
      onSubmit: async (payload) => {
        await SUN.fetch('/sun_admin/carriers/' + item.id, { method: 'PUT', body: payload });
        SUN.toast('物流商已更新');
        load();
      }
    });
  }

  function openCreate() {
    SUN_ADMIN.openForm({
      title: '新增物流商',
      values: { category: '经济', base_price: 8, price_per_kg: 2, delivery_days: 2, reputation: 4.5, fragile_support: 0, support_cities: '全国', status: 1, sort: 99 },
      fields: formFields(),
      onSubmit: async (payload) => {
        await SUN.fetch('/sun_admin/carriers', { method: 'POST', body: payload });
        SUN.toast('物流商已新增');
        load();
      }
    });
  }

  function remove(item) {
    SUN_ADMIN.confirmDelete(`确定删除物流商「${item.name}」？关联订单会保留但物流商显示为空`, async () => {
      try {
        await SUN.fetch('/sun_admin/carriers/' + item.id, { method: 'DELETE' });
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
    $('sun_carrier_search').addEventListener('click', () => {
      state.kw = $('sun_carrier_kw').value.trim();
      state.page = 1;
      load();
    });
    $('sun_carrier_kw').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') $('sun_carrier_search').click();
    });
    $('sun_carrier_add').addEventListener('click', openCreate);
  });
})();
