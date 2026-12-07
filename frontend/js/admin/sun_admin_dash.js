/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 仪表盘脚本：调用 /api/sun_admin/stat/overview 渲染统计卡片与图表
 */

(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  let cache = null;

  function renderCards(cards) {
    $('sun_card_orders').textContent = cards.orders;
    $('sun_card_today').textContent = cards.orders_today;
    $('sun_card_income').textContent = SUN.money(cards.income);
    $('sun_card_users').textContent = `${cards.users} / ${cards.carriers}`;
  }

  function renderLatest(list) {
    $('sun_latest_orders').innerHTML = list.map((o) => `
      <div class="sun_adm_item">
        <div class="sun_adm_item_head">
          <strong>${SUN.escape(o.order_no)}</strong>
          <span class="sun_tag sun_tag_primary">${SUN.escape(o.status)}</span>
        </div>
        <div class="sun_adm_item_body">
          ${SUN.escape(o.sender_city)} → ${SUN.escape(o.receiver_city)} ·
          ${SUN.escape(o.receiver_name)} · ${o.weight}kg ·
          <b>¥${SUN.money(o.price)}</b>
          <br><span class="sun_muted">${SUN.escape(o.carrier_name || '-')} · ${SUN.escape(o.created_at)}</span>
        </div>
      </div>`).join('');
  }

  function drawAll() {
    if (!cache) return;
    SUN_CHART.line($('sun_chart_trend'), cache.trend.dates, cache.trend.counts);
    SUN_CHART.hbar($('sun_chart_carrier'), cache.by_carrier);
    SUN_CHART.doughnut($('sun_chart_status'), cache.by_status);
  }

  async function load() {
    try {
      const data = await SUN.fetch('/sun_admin/stat/overview');
      cache = data;
      renderCards(data.cards);
      renderLatest(data.latest || []);
      $('sun_chart_trend_tip').textContent = `近 7 天共 ${data.trend.counts.reduce((a, b) => a + b, 0)} 单`;
      $('sun_chart_status_tip').textContent = `共 ${data.cards.orders} 单`;

      // 状态图例
      const legend = document.createElement('div');
      legend.className = 'sun_chips';
      legend.style.marginTop = '0.5rem';
      legend.innerHTML = (data.by_status || []).map((s, i) => {
        const colors = ['#ff6a00', '#2e90fa', '#12b76a', '#f79009', '#7a5af8'];
        return `<span class="sun_tag" style="background:${colors[i % colors.length]}1a;color:${colors[i % colors.length]}">
          ${SUN.escape(s.name)} ${s.value}</span>`;
      }).join('');
      $('sun_chart_status').insertAdjacentElement('afterend', legend);

      drawAll();
    } catch (err) {
      SUN.toast('统计数据加载失败：' + err.message);
    }
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const ok = await SUN_ADMIN.init();
    if (!ok) return;
    load();
    window.addEventListener('resize', SUN.debounce(drawAll, 200));
  });
})();
