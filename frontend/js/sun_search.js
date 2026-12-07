/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 搜索页脚本：关键词搜索、搜索历史（localStorage）、结果分组与关键词高亮
 */

(function () {
  'use strict';

  const HISTORY_KEY = 'sun_search_history';
  const input = SUN.el('#sun_search_input');
  const panel = SUN.el('#sun_search_panel');
  const resultBox = SUN.el('#sun_search_result');

  function highlight(text, kw) {
    const safe = SUN.escape(text);
    if (!kw) return safe;
    const pattern = new RegExp('(' + kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
    return safe.replace(pattern, '<em>$1</em>');
  }

  function renderHistory() {
    const list = SUN.store.get(HISTORY_KEY, []);
    const box = SUN.el('#sun_search_history');
    box.innerHTML = list.length
      ? list.map((kw) => `<button class="sun_chip" data-kw="${SUN.escape(kw)}">${SUN.escape(kw)}</button>`).join('')
      : '<span class="sun_muted">暂无搜索历史</span>';
    SUN.els('[data-kw]', box).forEach((chip) => {
      chip.addEventListener('click', () => {
        input.value = chip.dataset.kw;
        search();
      });
    });
  }

  function pushHistory(kw) {
    const list = SUN.store.get(HISTORY_KEY, []).filter((item) => item !== kw);
    list.unshift(kw);
    SUN.store.set(HISTORY_KEY, list.slice(0, 8));
    renderHistory();
  }

  function groupItem(icon, title, sub, href) {
    return `
      <a class="sun_result_item" href="${href}">
        <span class="sun_result_icon">${SUN.icon(icon)}</span>
        <span class="sun_result_body">
          <span class="sun_result_title">${title}</span>
          <span class="sun_result_sub">${sub}</span>
        </span>
        ${SUN.icon('arrow')}
      </a>`;
  }

  async function search() {
    const kw = String(input.value || '').trim();
    if (!kw) {
      SUN.toast('请输入搜索关键词');
      input.focus();
      return;
    }
    pushHistory(kw);
    resultBox.innerHTML = '<div class="sun_skeleton"></div><div class="sun_skeleton"></div>';
    try {
      const data = await SUN.fetch('/sun_search?kw=' + encodeURIComponent(kw));
      if (!data.total) {
        resultBox.innerHTML = `<div class="sun_empty"><img src="images/sun_empty.svg" alt="无结果">
          没有找到与「${SUN.escape(kw)}」相关的内容<br>试试搜索「顺丰」「大连」「次日达」</div>`;
        return;
      }

      const carrierHtml = data.carriers.map((c) => groupItem(
        c.logo || 'truck',
        highlight(c.name, kw),
        highlight(`首重 ¥${SUN.money(c.base_price)} · ${Number(c.delivery_days) <= 1 ? '次日达' : c.delivery_days + ' 天'} · 口碑 ${c.reputation}`, kw),
        `detail.html?id=${c.id}`
      )).join('');

      const stationHtml = data.stations.map((s) => groupItem(
        'store',
        highlight(s.name, kw),
        highlight(`${s.city} · ${s.address} · ${s.business_hours}`, kw),
        'about.html#stations'
      )).join('');

      const noticeHtml = data.notices.map((n) => groupItem(
        'bell',
        highlight(n.title, kw),
        highlight(n.content, kw),
        'about.html'
      )).join('');

      resultBox.innerHTML = `
        <p class="sun_muted" style="margin-bottom:0.5rem">找到 ${data.total} 条与「${SUN.escape(kw)}」相关的信息</p>
        ${carrierHtml ? `<div class="sun_card"><div class="sun_section_head"><h2 class="sun_section_title">寄件服务</h2><span class="sun_muted">${data.carriers.length} 项</span></div>${carrierHtml}</div>` : ''}
        ${stationHtml ? `<div class="sun_card" style="margin-top:0.75rem"><div class="sun_section_head"><h2 class="sun_section_title">服务网点</h2><span class="sun_muted">${data.stations.length} 个</span></div>${stationHtml}</div>` : ''}
        ${noticeHtml ? `<div class="sun_card" style="margin-top:0.75rem"><div class="sun_section_head"><h2 class="sun_section_title">公告</h2><span class="sun_muted">${data.notices.length} 条</span></div>${noticeHtml}</div>` : ''}`;
    } catch (err) {
      resultBox.innerHTML = `<div class="sun_empty">搜索失败：${SUN.escape(err.message)}</div>`;
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderHistory();
    SUN.el('#sun_search_go').addEventListener('click', search);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') search();
    });
    // 实时过滤（防抖）：输入即搜索
    input.addEventListener('input', SUN.debounce(() => {
      if (String(input.value).trim().length >= 2) search();
    }, 600));

    SUN.el('#sun_search_clear').addEventListener('click', () => {
      SUN.store.del(HISTORY_KEY);
      renderHistory();
      SUN.toast('已清空搜索历史');
    });

    SUN.els('#sun_search_hot [data-kw]').forEach((chip) => {
      chip.addEventListener('click', () => {
        input.value = chip.dataset.kw;
        search();
      });
    });

    const preset = SUN.qs('kw');
    if (preset) {
      input.value = preset;
      search();
    } else {
      input.focus();
      panel.style.display = '';
    }
  });
})();
