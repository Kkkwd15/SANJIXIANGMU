/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * AI 智能寄件助手（对话面板）
 * 前端只调用自己的后端 /api/sun_ai/advise，API Key 不暴露在浏览器
 */

(function () {
  'use strict';

  let options = {};
  let busy = false;

  function el(id) {
    return document.getElementById(id);
  }

  function bubble(role, html) {
    const row = document.createElement('div');
    row.className = 'sun_chat_row' + (role === 'user' ? ' sun_chat_row_user' : '');
    row.innerHTML = `
      <span class="sun_chat_avatar">${role === 'user' ? '我' : 'AI'}</span>
      <div class="sun_chat_bubble">${html}</div>`;
    el('sun_ai_body').appendChild(row);
    el('sun_ai_body').scrollTop = el('sun_ai_body').scrollHeight;
    return row.querySelector('.sun_chat_bubble');
  }

  function bar(label, value) {
    const percent = Math.round(Number(value) * 100);
    return `<div class="sun_ai_bar">${label} ${percent}%<div class="sun_ai_bar_track">
      <span class="sun_ai_bar_value" data-width="${percent}"></span></div></div>`;
  }

  function renderResults(data) {
    const body = el('sun_ai_body');
    const wrap = document.createElement('div');

    const sourceTag = data.source === 'llm'
      ? `<span class="sun_tag sun_tag_primary">LLM · ${SUN.escape(data.model)}</span>`
      : '<span class="sun_tag">本地规则引擎（LLM 不可用，已降级）</span>';
    const params = [
      data.parsed.dest ? `目的地 ${data.parsed.dest}` : '目的地待补充',
      `${data.parsed.weight} kg`,
      data.parsed.urgent ? '要求次日达' : '时效不限',
      data.parsed.fragile ? '易碎/贵重' : '普通物品'
    ];

    const cards = (data.top3 || []).map((c, i) => `
      <div class="sun_ai_result">
        <div class="sun_ai_result_head">
          <strong>${i + 1}. ${SUN.escape(c.name)}</strong>
          <span class="sun_tag sun_tag_primary">${Number(c.delivery_days) <= 1 ? '次日达' : c.delivery_days + ' 天'}</span>
          <span class="sun_price">¥${SUN.money(c.price)}</span>
        </div>
        <div class="sun_ai_bars">
          ${bar('成本', c.scores.cost)}
          ${bar('时效', c.scores.speed)}
          ${bar('口碑', c.scores.rep)}
        </div>
        <div style="display:flex;align-items:center;gap:0.5rem">
          <span class="sun_muted">口碑 ${c.reputation} · 得分 ${c.score}</span>
          <button class="sun_btn sun_btn_sm" style="margin-left:auto" type="button"
            data-pick="${SUN.escape(c.code)}" data-pid="${c.id}" data-price="${c.price}">用这家寄</button>
        </div>
      </div>`).join('');

    wrap.innerHTML = `
      <div class="sun_ai_result" style="background:#fffdfa">
        <div style="display:flex;flex-wrap:wrap;gap:0.375rem;margin-bottom:0.5rem">
          ${sourceTag}
          ${params.map((p) => `<span class="sun_tag">${SUN.escape(p)}</span>`).join('')}
          <span class="sun_tag sun_tag_amber">${SUN.escape(data.weights.label)}权重</span>
        </div>
        <p class="sun_muted" style="line-height:1.7">算法说明：成本 ${data.weights.w_cost} / 时效 ${data.weights.w_speed} / 口碑 ${data.weights.w_rep}，已完成归一化与硬约束过滤。</p>
      </div>
      ${cards}`;

    body.appendChild(wrap);

    // 动画填充得分条
    requestAnimationFrame(() => {
      SUN.els('.sun_ai_bar_value', wrap).forEach((node) => {
        node.style.width = node.dataset.width + '%';
      });
    });

    SUN.els('[data-pick]', wrap).forEach((btn) => {
      btn.addEventListener('click', () => {
        if (typeof options.onPick === 'function') {
          options.onPick({
            code: btn.dataset.pick,
            id: Number(btn.dataset.pid),
            price: Number(btn.dataset.price)
          }, data.parsed);
        }
        SUN.toast('已选择该物流商，填写地址后可下单');
        close();
      });
    });

    body.scrollTop = body.scrollHeight;
  }

  function typeText(node, text, done) {
    let i = 0;
    node.textContent = '';
    const timer = setInterval(() => {
      node.textContent = text.slice(0, i++);
      el('sun_ai_body').scrollTop = el('sun_ai_body').scrollHeight;
      if (i > text.length) {
        clearInterval(timer);
        if (done) done();
      }
    }, 18);
  }

  async function send() {
    const input = el('sun_ai_input');
    const text = String(input.value || '').trim();
    if (!text) {
      SUN.toast('请先描述寄件需求');
      return;
    }
    if (busy) return;
    busy = true;
    input.value = '';
    bubble('user', SUN.escape(text));

    const loading = bubble('ai', '<span class="sun_chat_loading"><i></i><i></i><i></i> 正在分析需求…</span>');
    el('sun_ai_send').disabled = true;

    try {
      const data = await SUN.fetch('/sun_ai/advise', {
        method: 'POST',
        body: { text, weight: options.weight ? options.weight() : undefined }
      });
      loading.innerHTML = '';
      typeText(loading, data.reply, () => renderResults(data));
    } catch (err) {
      loading.textContent = '抱歉，暂时无法完成推荐：' + err.message;
    } finally {
      busy = false;
      el('sun_ai_send').disabled = false;
    }
  }

  function open() {
    SUN.openSheet(el('sun_ai_sheet'), el('sun_ai_mask'));
    setTimeout(() => el('sun_ai_input').focus(), 300);
  }

  function close() {
    SUN.closeSheet(el('sun_ai_sheet'), el('sun_ai_mask'));
  }

  function init(opts) {
    options = opts || {};
    const fab = el('sun_ai_fab');
    if (!fab) return;
    fab.addEventListener('click', open);
    el('sun_ai_mask').addEventListener('click', close);
    el('sun_ai_close').addEventListener('click', close);
    el('sun_ai_send').addEventListener('click', send);
    el('sun_ai_input').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') send();
    });
    if (location.hash === '#ai') setTimeout(open, 400);
  }

  window.SUN_AI = { init, open, close };
})();
