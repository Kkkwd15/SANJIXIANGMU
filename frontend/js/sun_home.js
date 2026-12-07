/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 首页脚本：轮播图（自动播放 + 手势滑动 + 指示点）、公告跑马灯、热门服务渲染
 */

(function () {
  'use strict';

  /* ---------------- 轮播图 ---------------- */
  function initBanner() {
    const banner = SUN.el('#sun_banner');
    const track = SUN.el('#sun_banner_track');
    const dotsBox = SUN.el('#sun_banner_dots');
    if (!banner || !track) return;

    const total = track.children.length;
    let index = 0;
    let timer = null;

    for (let i = 0; i < total; i++) {
      const dot = document.createElement('span');
      dot.className = 'sun_banner_dot' + (i === 0 ? ' sun_banner_dot_active' : '');
      dotsBox.appendChild(dot);
    }

    function go(target) {
      index = (target + total) % total;
      track.style.transform = `translateX(-${index * 100}%)`;
      SUN.els('.sun_banner_dot', dotsBox).forEach((dot, i) => {
        dot.classList.toggle('sun_banner_dot_active', i === index);
      });
    }

    function play() {
      stop();
      timer = setInterval(() => go(index + 1), 4000);
    }

    function stop() {
      if (timer) clearInterval(timer);
      timer = null;
    }

    SUN.els('.sun_banner_dot', dotsBox).forEach((dot, i) => {
      dot.addEventListener('click', () => {
        go(i);
        play();
      });
    });

    // 手势滑动
    let startX = 0;
    let startY = 0;
    banner.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      stop();
    }, { passive: true });
    banner.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(index + (dx < 0 ? 1 : -1));
      play();
    }, { passive: true });

    // 鼠标悬停暂停
    banner.addEventListener('mouseenter', stop);
    banner.addEventListener('mouseleave', play);

    play();
  }

  /* ---------------- 公告 ---------------- */
  async function initNotice() {
    const text = SUN.el('#sun_notice_text');
    if (!text) return;
    try {
      const data = await SUN.fetch('/sun_notice/list');
      const list = data.list || [];
      if (!list.length) {
        text.textContent = '暂无服务公告';
        return;
      }
      text.textContent = list.map((n) => `${n.title}：${n.content}`).join('　　|　　');
      // 根据文字长度调整滚动时长，保证速度均匀
      const duration = Math.max(12, Math.round(text.textContent.length / 5));
      text.style.animationDuration = duration + 's';
    } catch (err) {
      text.textContent = '公告加载失败，请稍后重试';
    }
  }

  /* ---------------- 热门服务 ---------------- */
  async function initHotList() {
    const box = SUN.el('#sun_hot_list');
    if (!box) return;
    try {
      const data = await SUN.fetch('/sun_carriers/list?page=1&size=4&sort=default');
      if (!data.list.length) {
        box.innerHTML = '<div class="sun_empty">暂无可用服务</div>';
        return;
      }
      box.innerHTML = data.list.map((c) => SUN.renderCarrier(c)).join('');
    } catch (err) {
      box.innerHTML = `<div class="sun_empty">服务加载失败：${SUN.escape(err.message)}</div>`;
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initBanner();
    initNotice();
    initHotList();
  });
})();
