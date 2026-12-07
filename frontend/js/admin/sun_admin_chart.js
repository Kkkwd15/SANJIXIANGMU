/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 仪表盘图表：原生 canvas 绘制（不依赖任何图表库，数据全部来自统计接口）
 */

(function () {
  'use strict';

  const COLORS = ['#ff6a00', '#2e90fa', '#12b76a', '#f79009', '#7a5af8', '#e5484d', '#0e9384', '#98a0af'];

  function prepare(canvas) {
    const dpr = window.devicePixelRatio || 1;
    const width = canvas.clientWidth || 320;
    const height = canvas.clientHeight || 150;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    return { ctx, width, height };
  }

  /** 折线图（近 7 天趋势） */
  function line(canvas, labels, values) {
    const { ctx, width, height } = prepare(canvas);
    const padding = { top: 18, right: 20, bottom: 22, left: 30 };
    const chartW = width - padding.left - padding.right;
    const chartH = height - padding.top - padding.bottom;
    const max = Math.max.apply(null, values.concat([1]));
    const stepX = chartW / Math.max(1, values.length - 1);

    // 网格与 Y 轴刻度
    ctx.strokeStyle = '#eef0f4';
    ctx.fillStyle = '#98a0af';
    ctx.font = '10px -apple-system, sans-serif';
    ctx.textAlign = 'right';
    for (let i = 0; i <= 3; i++) {
      const y = padding.top + (chartH / 3) * i;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(width - padding.right, y);
      ctx.stroke();
      ctx.fillText(String(Math.round(max - (max / 3) * i)), padding.left - 6, y + 3);
    }

    // 折线与渐变面积
    const points = values.map((v, i) => ({
      x: padding.left + stepX * i,
      y: padding.top + chartH - (v / max) * chartH
    }));

    const grad = ctx.createLinearGradient(0, padding.top, 0, padding.top + chartH);
    grad.addColorStop(0, 'rgba(255,106,0,0.28)');
    grad.addColorStop(1, 'rgba(255,106,0,0.02)');
    ctx.beginPath();
    ctx.moveTo(points[0].x, padding.top + chartH);
    points.forEach((p) => ctx.lineTo(p.x, p.y));
    ctx.lineTo(points[points.length - 1].x, padding.top + chartH);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.beginPath();
    points.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.strokeStyle = '#ff6a00';
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // 数据点与 X 轴标签
    points.forEach((p, i) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = '#fff';
      ctx.fill();
      ctx.strokeStyle = '#ff6a00';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#98a0af';
      ctx.textAlign = 'center';
      const labelX = Math.min(width - 15, Math.max(15, p.x));
      ctx.fillText(labels[i], labelX, height - 6);
    });
  }

  /** 横向条形图（物流商订单量） */
  function hbar(canvas, rows) {
    const { ctx, width, height } = prepare(canvas);
    const list = rows.slice(0, 6);
    const max = Math.max.apply(null, list.map((r) => r.value).concat([1]));
    const rowH = height / Math.max(1, list.length);
    const labelW = 56;
    const valueW = 26;
    const barMax = width - labelW - valueW - 8;

    list.forEach((row, i) => {
      const y = rowH * i + rowH / 2;
      ctx.fillStyle = '#5b6474';
      ctx.font = '11px -apple-system, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(row.name.length > 4 ? row.name.slice(0, 4) : row.name, 0, y + 4);

      const barW = Math.max(4, (row.value / max) * barMax);
      ctx.fillStyle = '#eef0f4';
      ctx.beginPath();
      ctx.roundRect(labelW, y - 6, barMax, 12, 6);
      ctx.fill();

      const grad = ctx.createLinearGradient(labelW, 0, labelW + barW, 0);
      grad.addColorStop(0, COLORS[i % COLORS.length]);
      grad.addColorStop(1, '#ffb066');
      ctx.fillStyle = i === 0 ? grad : COLORS[i % COLORS.length];
      ctx.beginPath();
      ctx.roundRect(labelW, y - 6, barW, 12, 6);
      ctx.fill();

      ctx.fillStyle = '#1b2130';
      ctx.textAlign = 'right';
      ctx.fillText(String(row.value), width - 2, y + 4);
    });
  }

  /** 环形图（订单状态分布） */
  function doughnut(canvas, rows) {
    const { ctx, width, height } = prepare(canvas);
    const total = rows.reduce((sum, r) => sum + r.value, 0) || 1;
    const cx = width / 2;
    const cy = height / 2;
    const radius = Math.min(width, height) / 2 - 10;
    let start = -Math.PI / 2;

    rows.forEach((row, i) => {
      const angle = (row.value / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, start, start + angle);
      ctx.closePath();
      ctx.fillStyle = COLORS[i % COLORS.length];
      ctx.fill();
      start += angle;
    });

    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.6, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();

    ctx.fillStyle = '#1b2130';
    ctx.font = 'bold 16px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(total), cx, cy + 2);
    ctx.fillStyle = '#98a0af';
    ctx.font = '10px -apple-system, sans-serif';
    ctx.fillText('总订单', cx, cy + 16);
  }

  window.SUN_CHART = { line, hbar, doughnut };
})();
