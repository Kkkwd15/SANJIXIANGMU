/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 关于页脚本：服务网点按城市筛选、常见问题手风琴
 */

(function () {
  'use strict';

  const CITIES = ['全部', '大连', '北京', '上海', '杭州', '广州', '深圳', '成都', '武汉', '南京', '西安'];
  let currentCity = '全部';

  function renderCities() {
    const box = SUN.el('#sun_station_cities');
    box.innerHTML = CITIES.map((city) =>
      `<button class="sun_chip ${city === currentCity ? 'sun_chip_hot' : ''}" data-city="${city}">${city}</button>`
    ).join('');
    SUN.els('[data-city]', box).forEach((chip) => {
      chip.addEventListener('click', () => {
        currentCity = chip.dataset.city;
        renderCities();
        loadStations();
      });
    });
  }

  async function loadStations() {
    const box = SUN.el('#sun_station_list');
    box.innerHTML = '<div class="sun_skeleton" style="height:4rem"></div>';
    try {
      const data = await SUN.fetch(`/sun_stations/list?page=1&size=20&city=${encodeURIComponent(currentCity)}`);
      SUN.el('#sun_station_total').textContent = `共 ${data.total} 个网点`;
      if (!data.list.length) {
        box.innerHTML = '<div class="sun_empty">该城市暂无服务网点</div>';
        return;
      }
      box.innerHTML = data.list.map((s) => `
        <div class="sun_card" style="margin-bottom:0.625rem">
          <div class="sun_section_head" style="margin-bottom:0.25rem">
            <h3 class="sun_section_title" style="font-size:0.875rem">${SUN.escape(s.name)}</h3>
            <span class="sun_tag sun_tag_primary">${SUN.escape(s.city)}</span>
          </div>
          <p class="sun_muted">${SUN.escape(s.district)} · ${SUN.escape(s.address)}</p>
          <p class="sun_muted" style="margin-top:0.25rem">${SUN.escape(s.business_hours)} · ${SUN.escape(s.phone)}</p>
        </div>`).join('');
    } catch (err) {
      box.innerHTML = `<div class="sun_empty">网点加载失败：${SUN.escape(err.message)}</div>`;
    }
  }

  function renderFaq() {
    const items = [
      ['寄件后多久上门揽收？', '下单成功后 2 小时内快递员会电话联系，揽收后可在「物流查询」实时查看轨迹。'],
      ['运费如何计算？', '首重价 + 续重单价 ×（重量 - 1kg），实际以揽收称重为准，多退少补。'],
      ['支持哪些城市？', '菜鸟速递已覆盖全国 200 余城，页面详情中列出了主要城市，其余城市可咨询客服。'],
      ['易碎品怎么寄更安全？', '建议勾选「易碎品」并使用泡沫/气泡膜包装，同时勾选「保价」，破损可按保价金额理赔。'],
      ['未收到货怎么处理？', '先在「物流查询」查看轨迹，若超过承诺时效可拨打客服热线 400-100-1234 申请赔付。']
    ];
    SUN.el('#sun_about_faq').innerHTML = items.map(([q, a]) => `
      <div class="sun_faq_item">
        <button class="sun_faq_q" type="button"><span>${SUN.escape(q)}</span>${SUN.icon('arrow')}</button>
        <div class="sun_faq_a">${SUN.escape(a)}</div>
      </div>`).join('');
    SUN.els('.sun_faq_q').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = btn.parentElement;
        const opened = item.classList.contains('sun_faq_open');
        SUN.els('.sun_faq_item').forEach((i) => i.classList.remove('sun_faq_open'));
        if (!opened) item.classList.add('sun_faq_open');
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderCities();
    loadStations();
    renderFaq();
    if (location.hash === '#stations') {
      setTimeout(() => SUN.el('#stations').scrollIntoView({ behavior: 'smooth' }), 300);
    }
  });
})();
