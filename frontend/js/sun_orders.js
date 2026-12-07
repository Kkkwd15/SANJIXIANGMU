/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 我的订单脚本：登录拦截、状态选项卡、分页、订单详情与轨迹弹层
 */

(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const state = { page: 1, size: 6, status: SUN.qs('status') || '全部', total: 0 };
  const STATUS_KEY = { 待揽收: 'pending', 运输中: 'transit', 已签收: 'done', 已取消: 'cancel' };

  function orderCard(o) {
    return `
      <article class="sun_order" data-id="${o.id}">
        <div class="sun_order_head">
          <span>${SUN.escape(SUN.timeShort(o.created_at))} · ${SUN.escape(o.order_no)}</span>
          <span class="sun_order_status sun_order_status_${STATUS_KEY[o.status] || 'pending'}">${SUN.escape(o.status)}</span>
        </div>
        <div class="sun_order_body">
          <span class="sun_result_icon">${SUN.icon('truck')}</span>
          <div class="sun_order_route">
            <p>${SUN.escape(o.sender_city)} → ${SUN.escape(o.receiver_city)}
              <span>收件人 ${SUN.escape(o.receiver_name)}</span></p>
            <p class="sun_muted">${SUN.escape(o.carrier_name || '-')} · ${o.weight}kg · ${SUN.escape(o.goods_type)}</p>
          </div>
          <span class="sun_price">¥${SUN.money(o.price)}</span>
        </div>
        <div class="sun_order_foot">
          <span>${o.fragile ? '已保价 · ' : ''}${Number(o.insure) ? '含保价服务' : '标准服务'}</span>
          <span>查看详情 ›</span>
        </div>
      </article>`;
  }

  async function load() {
    const box = $('sun_order_list');
    box.innerHTML = '<div class="sun_skeleton"></div><div class="sun_skeleton"></div>';
    try {
      const data = await SUN.fetch(`/sun_orders/my?page=${state.page}&size=${state.size}&status=${encodeURIComponent(state.status)}`);
      state.total = data.total;
      if (!data.list.length) {
        box.innerHTML = `<div class="sun_empty"><img src="images/sun_empty.svg" alt="暂无订单">
          暂无${state.status === '全部' ? '' : state.status}订单<br>去寄一件吧</div>`;
        $('sun_order_pager').innerHTML = '';
        return;
      }
      box.innerHTML = data.list.map(orderCard).join('');
      SUN.els('.sun_order').forEach((card) => {
        card.addEventListener('click', () => showDetail(Number(card.dataset.id)));
      });
      SUN.renderPager($('sun_order_pager'), state.page, data.total, state.size, (p) => {
        state.page = p;
        load();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    } catch (err) {
      box.innerHTML = `<div class="sun_empty">${SUN.escape(err.message)}</div>`;
    }
  }

  async function showDetail(id) {
    const drawer = $('sun_order_drawer');
    const mask = $('sun_order_mask');
    const body = $('sun_order_drawer_body');
    body.innerHTML = '<div class="sun_skeleton" style="height:8rem"></div>';
    drawer.classList.add('sun_drawer_show');
    mask.classList.add('sun_drawer_mask_show');

    try {
      const data = await SUN.fetch('/sun_orders/detail?id=' + id);
      const o = data.order;
      $('sun_order_drawer_no').textContent = o.order_no;

      const nodes = data.nodes || [];
      const timeline = nodes.length
        ? `<div class="sun_timeline" style="margin-top:0.75rem">${nodes.map((n) => `
            <div class="sun_timeline_item ${n.node_status === 'current' ? 'sun_timeline_current' : ''}">
              <p class="sun_timeline_desc">${SUN.escape(n.node_desc)}</p>
              <p class="sun_timeline_meta">${SUN.escape(n.node_city)} · ${SUN.escape(SUN.timeShort(n.node_time))}</p>
            </div>`).join('')}</div>`
        : '<p class="sun_muted" style="margin-top:0.75rem">快递员正在揽收，暂无轨迹</p>';

      body.innerHTML = `
        <div class="sun_card" style="box-shadow:none;padding:0">
          <div class="sun_section_head">
            <h2 class="sun_section_title">${SUN.escape(o.carrier_name || '-')}</h2>
            <span class="sun_tag sun_tag_primary">${SUN.escape(o.status)}</span>
          </div>
          <p class="sun_muted" style="line-height:1.9">
            寄件：${SUN.escape(o.sender_name)} ${SUN.escape(o.sender_phone)}<br>
            ${SUN.escape(o.sender_city)} ${SUN.escape(o.sender_address)}<br>
            收件：${SUN.escape(o.receiver_name)} ${SUN.escape(o.receiver_phone)}<br>
            ${SUN.escape(o.receiver_city)} ${SUN.escape(o.receiver_address)}
          </p>
          <p class="sun_muted" style="margin-top:0.5rem">
            重量 ${o.weight}kg · ${SUN.escape(o.goods_type)} · 运费 <span class="sun_price">¥${SUN.money(o.price)}</span>
            ${o.remark ? '<br>备注：' + SUN.escape(o.remark) : ''}
          </p>
        </div>
        <div class="sun_card" style="box-shadow:none;padding:0;margin-top:0.75rem">
          <h2 class="sun_section_title">物流轨迹</h2>
          ${timeline}
        </div>
        <a class="sun_btn sun_btn_block" style="margin-top:1rem" href="track.html?no=${encodeURIComponent(o.order_no)}">查看完整轨迹</a>`;
    } catch (err) {
      body.innerHTML = `<div class="sun_empty">${SUN.escape(err.message)}</div>`;
    }
  }

  function closeDrawer() {
    $('sun_order_drawer').classList.remove('sun_drawer_show');
    $('sun_order_mask').classList.remove('sun_drawer_mask_show');
  }

  document.addEventListener('DOMContentLoaded', () => {
    // 未登录拦截
    if (!SUN.auth.isLogin()) {
      location.href = 'login.html?redirect=' + encodeURIComponent('orders.html');
      return;
    }

    // 选项卡高亮初始值
    SUN.els('.sun_tab').forEach((tab) => {
      tab.classList.toggle('sun_tab_active', tab.dataset.status === state.status);
      tab.addEventListener('click', () => {
        SUN.els('.sun_tab').forEach((t) => t.classList.remove('sun_tab_active'));
        tab.classList.add('sun_tab_active');
        state.status = tab.dataset.status;
        state.page = 1;
        load();
      });
    });

    $('sun_order_close').addEventListener('click', closeDrawer);
    $('sun_order_mask').addEventListener('click', closeDrawer);

    if (SUN.qs('created')) SUN.toast('下单成功：' + SUN.qs('created'));
    load();
  });
})();
