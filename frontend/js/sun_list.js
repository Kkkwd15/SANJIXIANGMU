/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 列表页脚本：分类 tab、排序、分页、骨架屏
 */

(function () {
  'use strict';

  const state = {
    page: 1,
    size: 6,
    category: '全部',
    sort: 'default',
    kw: SUN.qs('kw'),
    total: 0
  };

  const listBox = SUN.el('#sun_list');
  const pagerBox = SUN.el('#sun_pager');
  const summary = SUN.el('#sun_list_summary');

  async function load(scrollTop) {
    listBox.innerHTML = '<div class="sun_skeleton"></div><div class="sun_skeleton"></div><div class="sun_skeleton"></div>';
    try {
      const params = new URLSearchParams({
        page: state.page,
        size: state.size,
        category: state.category === '全部' ? '' : state.category,
        sort: state.sort
      });
      if (state.kw) params.set('kw', state.kw);

      const data = await SUN.fetch('/sun_carriers/list?' + params.toString());
      state.total = data.total;

      if (!data.list.length) {
        listBox.innerHTML = `<div class="sun_empty"><img src="images/sun_empty.svg" alt="暂无服务">没有找到匹配的寄件服务</div>`;
        summary.textContent = '共 0 项服务';
        pagerBox.innerHTML = '';
        return;
      }

      listBox.innerHTML = data.list.map((c) => SUN.renderCarrier(c)).join('');
      summary.textContent = `共 ${data.total} 项服务 · 当前按${state.sort === 'default' ? '综合' : '所选'}排序`;
      SUN.renderPager(pagerBox, state.page, data.total, state.size, (p) => {
        state.page = p;
        load(true);
      });

      if (scrollTop) window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      listBox.innerHTML = `<div class="sun_empty">加载失败：${SUN.escape(err.message)}</div>`;
    }
  }

  function bindTabs() {
    SUN.els('.sun_tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        SUN.els('.sun_tab').forEach((t) => t.classList.remove('sun_tab_active'));
        tab.classList.add('sun_tab_active');
        state.category = tab.dataset.category;
        state.page = 1;
        load();
      });
    });

    SUN.els('.sun_sortbtn').forEach((btn) => {
      btn.addEventListener('click', () => {
        SUN.els('.sun_sortbtn').forEach((b) => b.classList.remove('sun_sortbtn_active'));
        btn.classList.add('sun_sortbtn_active');
        state.sort = btn.dataset.sort;
        state.page = 1;
        load();
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindTabs();
    if (state.kw) summary.textContent = `搜索「${state.kw}」的结果`;
    load();
  });
})();
