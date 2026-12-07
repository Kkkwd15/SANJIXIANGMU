/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 详情页脚本：从 URL 读取 id → 调用详情接口 → 渲染详情 / 价格表 / FAQ / 相关推荐
 */

(function () {
  'use strict';

  const id = Number(SUN.qs('id'));

  function faqHtml(name, category) {
    const items = [
      [`${name}多久能送达？`, '揽收后按详情页标注的预计时效送达，遇恶劣天气或节假日顺延，可在「物流查询」中实时查看轨迹。'],
      ['易碎品可以寄吗？', category === '经济'
        ? '该服务支持基础保价，建议寄件时勾选「保价」并加购缓冲包装，破损可申请理赔。'
        : '支持易碎品保价与专业包装，建议寄件时勾选「保价」，破损按保价金额赔付。'],
      ['可以上门取件吗？', '支持快递员上门揽收，下单后 2 小时内会有快递员联系您，请保持电话畅通。'],
      ['运费怎么计算？', '按「首重价 + 续重单价 ×（重量 - 1kg）」计算，实际以称重结果为准，多退少补。']
    ];
    return items.map(([q, a]) => `
      <div class="sun_faq_item">
        <button class="sun_faq_q" type="button">
          <span>${SUN.escape(q)}</span>
          ${SUN.icon('arrow')}
        </button>
        <div class="sun_faq_a">${SUN.escape(a)}</div>
      </div>`).join('');
  }

  async function load() {
    if (!id) {
      SUN.el('#sun_detail_main').innerHTML =
        '<div class="sun_empty"><img src="images/sun_empty.svg" alt="参数错误">缺少服务 ID，请从列表页进入</div>';
      return;
    }
    try {
      const data = await SUN.fetch('/sun_carriers/detail?id=' + id);
      const c = data.carrier;

      document.title = `${c.name} · 服务详情 · 菜鸟物流`;
      SUN.el('#sun_detail_name').textContent = c.name;
      SUN.el('#sun_detail_tags').innerHTML =
        `<span class="sun_tag">${SUN.escape(c.category)}</span>` +
        (c.tags || []).map((t) => `<span class="sun_tag">${SUN.escape(t)}</span>`).join('');
      SUN.el('#sun_detail_price').textContent = SUN.money(c.base_price);
      SUN.el('#sun_detail_days').textContent = Number(c.delivery_days) <= 1 ? '次日' : c.delivery_days + ' 天';
      SUN.el('#sun_detail_rep').textContent = c.reputation;
      SUN.el('#sun_detail_insure').textContent = Number(c.fragile_support) === 1 ? '支持' : '不支持';
      SUN.el('#sun_detail_intro').textContent = c.intro;

      const logoUse = document.querySelector('#sun_detail_hero use');
      if (logoUse) logoUse.setAttribute('href', `${SUN.ICON_BASE}#sun-${c.logo || 'box'}`);

      // 运费参考表
      const weights = [1, 2, 3, 5, 10];
      SUN.el('#sun_detail_prices').innerHTML = weights.map((w) => {
        const price = Math.round((Number(c.base_price) + Math.max(0, w - 1) * Number(c.price_per_kg)) * 100) / 100;
        return `<tr><td>${w} kg</td><td>${w === 1 ? '首重价' : `首重 + ${w - 1}kg × ¥${SUN.money(c.price_per_kg)}`}</td>
          <td class="sun_price">¥${SUN.money(price)}</td></tr>`;
      }).join('');

      SUN.el('#sun_detail_cities').innerHTML = (c.support_cities || []).length
        ? c.support_cities.map((city) => `<span class="sun_tag sun_tag_blue">${SUN.escape(city)}</span>`).join('')
        : '<span class="sun_tag">全国可达</span>';

      SUN.el('#sun_detail_faq').innerHTML = faqHtml(c.name, c.category);
      bindFaq();

      SUN.el('#sun_detail_related').innerHTML = (data.related || []).map((r) => `
        <a class="sun_related_card" href="detail.html?id=${r.id}">
          <strong>${SUN.escape(r.name)}</strong>
          <p>首重 ¥${SUN.money(r.base_price)} · ${Number(r.delivery_days) <= 1 ? '次日达' : r.delivery_days + ' 天'}</p>
          <p>口碑 ${r.reputation}</p>
        </a>`).join('') || '<p class="sun_muted">暂无推荐</p>';

      SUN.el('#sun_detail_go').setAttribute('href', `send.html?carrier=${c.code}`);
    } catch (err) {
      SUN.el('#sun_detail_main').innerHTML =
        `<div class="sun_empty"><img src="images/sun_empty.svg" alt="加载失败">${SUN.escape(err.message)}</div>`;
    }
  }

  function bindFaq() {
    SUN.els('.sun_faq_q').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = btn.parentElement;
        const opened = item.classList.contains('sun_faq_open');
        SUN.els('.sun_faq_item').forEach((i) => i.classList.remove('sun_faq_open'));
        if (!opened) item.classList.add('sun_faq_open');
      });
    });
  }

  document.addEventListener('DOMContentLoaded', load);
})();
