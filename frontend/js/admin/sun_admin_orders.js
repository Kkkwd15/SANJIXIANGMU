/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 订单管理脚本：列表、搜索、状态筛选、分页、新增、编辑、删除
 */

(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const state = { page: 1, size: 5, kw: '', status: '', total: 0 };
  let carriers = [];

  function itemHtml(o) {
    return `
      <article class="sun_adm_item" data-id="${o.id}">
        <div class="sun_adm_item_head">
          <strong>${SUN.escape(o.order_no)}</strong>
          <span class="sun_tag ${o.status === '已签收' ? 'sun_tag_green' : o.status === '运输中' ? 'sun_tag_blue' : 'sun_tag_amber'}">${SUN.escape(o.status)}</span>
        </div>
        <div class="sun_adm_item_body">
          ${SUN.escape(o.sender_city)} → ${SUN.escape(o.receiver_city)} ·
          ${SUN.escape(o.receiver_name)}（${SUN.escape(o.receiver_phone)}）<br>
          ${SUN.escape(o.carrier_name || '-')} · ${o.weight}kg · <b>¥${SUN.money(o.price)}</b>
          <br><span class="sun_muted">用户 ${SUN.escape(o.user_name || '-')} · ${SUN.escape(o.created_at)}</span>
        </div>
        <div class="sun_adm_item_ops">
          <button class="sun_btn sun_btn_sm sun_btn_line" data-act="edit" type="button">编辑</button>
          <button class="sun_btn sun_btn_sm sun_btn_ghost" data-act="status" type="button">流转状态</button>
          <button class="sun_btn sun_btn_sm sun_btn_danger" data-act="del" type="button">删除</button>
        </div>
      </article>`;
  }

  async function load() {
    const box = $('sun_order_admin_list');
    box.innerHTML = '<div class="sun_skeleton"></div><div class="sun_skeleton"></div>';
    try {
      const params = new URLSearchParams({ page: state.page, size: state.size });
      if (state.kw) params.set('kw', state.kw);
      if (state.status) params.set('status', state.status);
      const data = await SUN.fetch('/sun_admin/orders?' + params.toString());
      state.total = data.total;
      $('sun_order_summary').textContent = `共 ${data.total} 条订单`;

      if (!data.list.length) {
        box.innerHTML = '<div class="sun_empty">没有符合条件的订单</div>';
        $('sun_order_admin_pager').innerHTML = '';
        return;
      }
      box.innerHTML = data.list.map(itemHtml).join('');
      SUN.els('.sun_adm_item', box).forEach((card) => {
        const order = data.list.find((o) => o.id === Number(card.dataset.id));
        SUN.els('[data-act]', card).forEach((btn) => {
          btn.addEventListener('click', () => {
            if (btn.dataset.act === 'edit') openEdit(order);
            if (btn.dataset.act === 'del') removeOrder(order);
            if (btn.dataset.act === 'status') openStatus(order);
          });
        });
      });
      SUN_ADMIN.bindPager('sun_order_admin_pager', state.page, data.total, state.size, (p) => {
        state.page = p;
        load();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    } catch (err) {
      box.innerHTML = `<div class="sun_empty">${SUN.escape(err.message)}</div>`;
    }
  }

  async function loadCarriers() {
    try {
      const data = await SUN.fetch('/sun_carriers/list?page=1&size=20');
      carriers = data.list || [];
    } catch (err) {
      carriers = [];
    }
  }

  function carrierOptions(selected) {
    return carriers.map((c) => ({ value: c.id, label: `${c.name}（¥${c.base_price} 起 / ${c.delivery_days} 天）` }))
      .map((o) => ({ value: o.value, label: o.label, selected: o.value === selected }));
  }

  function openEdit(order) {
    SUN_ADMIN.openForm({
      title: '编辑订单 ' + order.order_no,
      values: {
        carrier_id: order.carrier_id,
        receiver_name: order.receiver_name,
        receiver_phone: order.receiver_phone,
        receiver_city: order.receiver_city,
        receiver_address: order.receiver_address,
        weight: order.weight,
        goods_type: order.goods_type,
        price: order.price,
        status: order.status,
        remark: order.remark
      },
      fields: [
        { name: 'carrier_id', label: '物流商', type: 'select', required: true, options: carrierOptions(order.carrier_id) },
        { name: 'receiver_name', label: '收件人', required: true },
        { name: 'receiver_phone', label: '收件人手机号', required: true },
        { name: 'receiver_city', label: '收件城市', required: true },
        { name: 'receiver_address', label: '收件地址', required: true },
        { name: 'weight', label: '重量（kg）', type: 'number', step: '0.5', min: 0.5, required: true },
        { name: 'goods_type', label: '物品类型' },
        { name: 'price', label: '运费（元）', type: 'number', step: '0.01', min: 0, required: true },
        { name: 'status', label: '订单状态', type: 'select', options: ['待揽收', '运输中', '已签收', '已取消'] },
        { name: 'remark', label: '备注', type: 'textarea' }
      ],
      onSubmit: async (payload) => {
        await SUN.fetch('/sun_admin/orders/' + order.id, { method: 'PUT', body: payload });
        SUN.toast('订单已更新');
        load();
      }
    });
  }

  function openStatus(order) {
    SUN_ADMIN.openForm({
      title: '流转状态 · ' + order.order_no,
      values: { status: order.status },
      fields: [{ name: 'status', label: '新状态', type: 'select', options: ['待揽收', '运输中', '已签收', '已取消'] }],
      onSubmit: async (payload) => {
        await SUN.fetch('/sun_admin/orders/' + order.id, {
          method: 'PUT',
          body: {
            carrier_id: order.carrier_id,
            receiver_phone: order.receiver_phone,
            receiver_name: order.receiver_name,
            receiver_city: order.receiver_city,
            receiver_address: order.receiver_address,
            weight: order.weight,
            goods_type: order.goods_type,
            price: order.price,
            remark: order.remark,
            status: payload.status
          }
        });
        SUN.toast('状态已更新，已自动补记轨迹');
        load();
      }
    });
  }

  function openCreate() {
    SUN_ADMIN.openForm({
      title: '新增订单（代客下单）',
      values: { carrier_id: carriers[0] ? carriers[0].id : '', weight: 1, status: '待揽收', user_id: 2 },
      fields: [
        { name: 'carrier_id', label: '物流商', type: 'select', required: true, options: carrierOptions(carriers[0] ? carriers[0].id : '') },
        { name: 'user_id', label: '下单用户 ID', type: 'number', min: 1, required: true },
        { name: 'receiver_name', label: '收件人', required: true },
        { name: 'receiver_phone', label: '收件人手机号', required: true },
        { name: 'receiver_city', label: '收件城市', required: true },
        { name: 'receiver_address', label: '收件地址', required: true },
        { name: 'weight', label: '重量（kg）', type: 'number', step: '0.5', min: 0.5, required: true },
        { name: 'goods_type', label: '物品类型' },
        { name: 'price', label: '运费（元，留空自动计算）', type: 'number', step: '0.01', min: 0 },
        { name: 'status', label: '订单状态', type: 'select', options: ['待揽收', '运输中', '已签收'] },
        { name: 'remark', label: '备注', type: 'textarea' }
      ],
      onSubmit: async (payload) => {
        if (!payload.price) delete payload.price;
        const data = await SUN.fetch('/sun_admin/orders', { method: 'POST', body: payload });
        SUN.toast('已创建订单 ' + data.order_no);
        load();
      }
    });
  }

  function removeOrder(order) {
    SUN_ADMIN.confirmDelete(`确定删除订单 ${order.order_no}？`, async () => {
      try {
        await SUN.fetch('/sun_admin/orders/' + order.id, { method: 'DELETE' });
        SUN.toast('订单已删除');
        load();
      } catch (err) {
        SUN.toast(err.message);
      }
    });
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const ok = await SUN_ADMIN.init();
    if (!ok) return;
    await loadCarriers();
    load();

    $('sun_order_search').addEventListener('click', () => {
      state.kw = $('sun_order_kw').value.trim();
      state.page = 1;
      load();
    });
    $('sun_order_kw').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') $('sun_order_search').click();
    });
    $('sun_order_status').addEventListener('change', () => {
      state.status = $('sun_order_status').value;
      state.page = 1;
      load();
    });
    $('sun_order_add').addEventListener('click', openCreate);
  });
})();
