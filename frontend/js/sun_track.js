/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 查询页脚本：canvas 扫描动效、单号查询、localStorage 查询历史、轨迹时间轴
 */

(function () {
  'use strict';

  const input = SUN.el('#sun_track_input');
  const btn = SUN.el('#sun_track_btn');
  const result = SUN.el('#sun_track_result');
  const ring = SUN.el('#sun_track_ring');
  const canvas = SUN.el('#sun_track_canvas');
  const historyBox = SUN.el('#sun_track_history');
  const HISTORY_KEY = 'sun_track_history';

  /* ---------------- canvas 扫描动效 ---------------- */
  let rafId = null;
  let scanning = false;

  function drawScan(time) {
    const ctx = canvas.getContext('2d');
    const size = canvas.width;
    const center = size / 2;
    ctx.clearRect(0, 0, size, size);

    // 外圈虚线
    ctx.save();
    ctx.translate(center, center);
    ctx.rotate((time / 1400) % (Math.PI * 2));
    ctx.strokeStyle = 'rgba(255,106,0,0.55)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, center - 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 扫描扇形
    const angle = (time / 900) % (Math.PI * 2);
    ctx.save();
    ctx.translate(center, center);
    const grad = ctx.createLinearGradient(0, 0, Math.cos(angle) * center, Math.sin(angle) * center);
    grad.addColorStop(0, 'rgba(255,106,0,0.55)');
    grad.addColorStop(1, 'rgba(255,106,0,0)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(angle) * (center - 8), Math.sin(angle) * (center - 8));
    ctx.stroke();
    ctx.restore();

    // 中心包裹图标
    ctx.fillStyle = '#ff6a00';
    ctx.beginPath();
    ctx.roundRect(center - 13, center - 10, 26, 20, 4);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(center - 13, center - 2);
    ctx.lineTo(center + 13, center - 2);
    ctx.moveTo(center, center - 10);
    ctx.lineTo(center, center + 10);
    ctx.stroke();

    if (scanning) rafId = requestAnimationFrame(drawScan);
  }

  function startScan() {
    if (scanning) return;
    scanning = true;
    ring.classList.add('sun_track_ring_active');
    rafId = requestAnimationFrame(drawScan);
  }

  function stopScan() {
    scanning = false;
    ring.classList.remove('sun_track_ring_active');
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  /* ---------------- 历史记录 ---------------- */
  function renderHistory() {
    const list = SUN.store.get(HISTORY_KEY, []);
    if (!list.length) {
      historyBox.innerHTML = '<span class="sun_muted">暂无查询记录</span>';
      return;
    }
    historyBox.innerHTML = list.map((no) => `<button class="sun_chip" data-no="${SUN.escape(no)}">${SUN.escape(no)}</button>`).join('')
      + '<button class="sun_chip" id="sun_track_clear">清空</button>';
    SUN.els('[data-no]', historyBox).forEach((chip) => {
      chip.addEventListener('click', () => {
        input.value = chip.dataset.no;
        query();
      });
    });
    SUN.el('#sun_track_clear').addEventListener('click', () => {
      SUN.store.del(HISTORY_KEY);
      renderHistory();
    });
  }

  function pushHistory(no) {
    const list = SUN.store.get(HISTORY_KEY, []).filter((item) => item !== no);
    list.unshift(no);
    SUN.store.set(HISTORY_KEY, list.slice(0, 6));
    renderHistory();
  }

  /* ---------------- 查询 ---------------- */
  async function query() {
    const no = String(input.value || '').trim().toUpperCase();
    if (!no) {
      SUN.toast('请输入快递单号');
      input.focus();
      return;
    }
    if (no.length < 6) {
      SUN.toast('单号至少 6 位');
      return;
    }

    startScan();
    result.innerHTML = '<div class="sun_card"><div class="sun_skeleton" style="margin:0"></div></div>';
    btn.disabled = true;

    try {
      const data = await SUN.fetch('/sun_track/query?no=' + encodeURIComponent(no));
      const order = data.order;
      const nodes = data.nodes || [];
      pushHistory(no);

      const timeline = nodes.length
        ? `<div class="sun_timeline">${nodes.map((n) => `
            <div class="sun_timeline_item ${n.node_status === 'current' ? 'sun_timeline_current' : ''}">
              <p class="sun_timeline_desc">${SUN.escape(n.node_desc)}</p>
              <p class="sun_timeline_meta">${SUN.escape(n.node_city)} · ${SUN.escape(SUN.timeShort(n.node_time))}</p>
            </div>`).join('')}</div>`
        : `<div class="sun_empty" style="padding:1.5rem 0">${SUN.escape(data.tip || '暂无轨迹信息')}</div>`;

      result.innerHTML = `
        <div class="sun_card">
          <div class="sun_section_head">
            <h2 class="sun_section_title">${SUN.escape(order.order_no)}</h2>
            <span class="sun_tag sun_tag_primary">${SUN.escape(order.status)}</span>
          </div>
          <p class="sun_muted">${SUN.escape(order.carrier_name)} · 收件人 ${SUN.escape(order.receiver_name)} · ${order.weight}kg · 目的地 ${SUN.escape(order.receiver_city)}</p>
        </div>
        <div class="sun_card" style="margin-top:0.75rem">
          <div class="sun_section_head"><h2 class="sun_section_title">物流轨迹</h2><span class="sun_muted">${nodes.length} 条记录</span></div>
          ${timeline}
        </div>`;
      SUN.toast('查询成功');
    } catch (err) {
      result.innerHTML = `<div class="sun_empty"><img src="images/sun_empty.svg" alt="未查询到">${SUN.escape(err.message)}</div>`;
    } finally {
      btn.disabled = false;
      stopScan();
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    startScan();
    renderHistory();
    btn.addEventListener('click', query);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') query();
    });

    const preset = SUN.qs('no');
    if (preset) {
      input.value = preset;
      query();
    }
  });
})();
