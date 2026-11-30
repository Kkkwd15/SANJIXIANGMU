/**
 * 姓名：孙宁 | 学号：24001011016 |
 * 时间：2026-11-30 | 大模型：Auto
 * KK民宿服务网站 首页脚本：canvas 背景动画（漂浮粒子 + 连线 + 鼠标交互）
 */

(function () {
  const sun_canvas = document.getElementById('sun_canvas_bg');
  const sun_ctx = sun_canvas.getContext('2d');

  // 粒子配置
  const sun_config = {
    count: 90,          // 粒子数量
    max_dist: 130,      // 粒子连线最大距离
    mouse_dist: 170     // 鼠标交互距离
  };

  let sun_particles = [];
  let sun_mouse = { x: null, y: null };
  let sun_anim_id = null;

  // 初始化画布尺寸
  function sun_resize() {
    sun_canvas.width = window.innerWidth;
    sun_canvas.height = window.innerHeight;
  }

  // 随机数工具
  function sun_random(min, max) {
    return Math.random() * (max - min) + min;
  }

  // 创建单个粒子
  function sun_create_particle() {
    return {
      x: sun_random(0, sun_canvas.width),
      y: sun_random(0, sun_canvas.height),
      vx: sun_random(-0.45, 0.45),
      vy: sun_random(-0.45, 0.45),
      r: sun_random(1.2, 2.8),
      hue: sun_random(170, 200) // 青-蓝色系
    };
  }

  // 初始化粒子集合
  function sun_init_particles() {
    sun_particles = [];
    const count = window.innerWidth < 640
      ? Math.round(sun_config.count * 0.6)
      : sun_config.count;
    for (let i = 0; i < count; i++) {
      sun_particles.push(sun_create_particle());
    }
  }

  // 绘制并更新一帧
  function sun_draw_frame() {
    sun_ctx.clearRect(0, 0, sun_canvas.width, sun_canvas.height);

    for (let i = 0; i < sun_particles.length; i++) {
      const p = sun_particles[i];

      // 移动与边界反弹
      p.x += p.vx;
      p.y += p.vy;
      if (p.x <= 0 || p.x >= sun_canvas.width) p.vx *= -1;
      if (p.y <= 0 || p.y >= sun_canvas.height) p.vy *= -1;

      // 绘制粒子光点
      sun_ctx.beginPath();
      sun_ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      sun_ctx.fillStyle = `hsla(${p.hue}, 85%, 70%, 0.85)`;
      sun_ctx.shadowBlur = 8;
      sun_ctx.shadowColor = `hsla(${p.hue}, 85%, 70%, 0.8)`;
      sun_ctx.fill();
      sun_ctx.shadowBlur = 0;

      // 粒子之间连线
      for (let j = i + 1; j < sun_particles.length; j++) {
        const q = sun_particles[j];
        const dx = p.x - q.x;
        const dy = p.y - q.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < sun_config.max_dist) {
          sun_ctx.beginPath();
          sun_ctx.moveTo(p.x, p.y);
          sun_ctx.lineTo(q.x, q.y);
          sun_ctx.strokeStyle = `hsla(${p.hue}, 85%, 75%, ${
            1 - dist / sun_config.max_dist
          })`;
          sun_ctx.lineWidth = 0.7;
          sun_ctx.stroke();
        }
      }

      // 鼠标跟随连线
      if (sun_mouse.x !== null) {
        const mdx = p.x - sun_mouse.x;
        const mdy = p.y - sun_mouse.y;
        const mdist = Math.sqrt(mdx * mdx + mdy * mdy);
        if (mdist < sun_config.mouse_dist) {
          sun_ctx.beginPath();
          sun_ctx.moveTo(p.x, p.y);
          sun_ctx.lineTo(sun_mouse.x, sun_mouse.y);
          sun_ctx.strokeStyle = `hsla(190, 90%, 80%, ${
            1 - mdist / sun_config.mouse_dist
          })`;
          sun_ctx.lineWidth = 0.9;
          sun_ctx.stroke();
        }
      }
    }

    sun_anim_id = requestAnimationFrame(sun_draw_frame);
  }

  // 鼠标 / 触摸交互
  window.addEventListener('mousemove', (e) => {
    sun_mouse.x = e.clientX;
    sun_mouse.y = e.clientY;
  });
  window.addEventListener('mouseout', () => {
    sun_mouse.x = null;
    sun_mouse.y = null;
  });
  window.addEventListener('touchmove', (e) => {
    if (e.touches.length > 0) {
      sun_mouse.x = e.touches[0].clientX;
      sun_mouse.y = e.touches[0].clientY;
    }
  }, { passive: true });
  window.addEventListener('touchend', () => {
    sun_mouse.x = null;
    sun_mouse.y = null;
  });

  // 窗口尺寸变化：重置画布并重新分布粒子
  window.addEventListener('resize', () => {
    sun_resize();
    sun_init_particles();
  });

  // 页面不可见时暂停动画，节省性能
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(sun_anim_id);
      sun_anim_id = null;
    } else if (!sun_anim_id) {
      sun_draw_frame();
    }
  });

  // 启动
  sun_resize();
  sun_init_particles();
  sun_draw_frame();

  // 按项目约定：页面加载信息输出到浏览器控制台
  console.log('[sun] KK民宿服务网站首页加载完成（canvas 背景动画已启动）');
})();
