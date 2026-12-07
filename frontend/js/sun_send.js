/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 寄件页脚本：省市级联、表单校验、实时运费试算、下单、AI 结果联动
 */

(function () {
  'use strict';

  const state = {
    carriers: [],
    carrier: null,
    quoteTimer: null,
    fragile: 0,
    insure: 0,
    urgent: 0
  };

  const $ = (id) => document.getElementById(id);

  /* ---------------- 城市数据 ---------------- */
  async function loadCities() {
    const selects = [$('sun_sender_city'), $('sun_receiver_city')];
    try {
      const resp = await fetch('data/sun_cities.json');
      const data = await resp.json();
      const options = data.provinces.map((p) => {
        const cities = p.cities.map((c) => `<option value="${c}">${c}</option>`).join('');
        return `<optgroup label="${p.name}">${cities}</optgroup>`;
      }).join('');
      selects.forEach((sel) => {
        sel.innerHTML = '<option value="">请选择城市</option>' + options;
      });
      $('sun_sender_city').value = '大连';
      $('sun_receiver_city').value = '杭州';
    } catch (err) {
      selects.forEach((sel) => {
        sel.innerHTML = '<option value="大连">大连</option><option value="杭州">杭州</option>';
      });
    }
  }

  /* ---------------- 城市联动的目的地变化 → 重新试算 ---------------- */
  function bindCitySync() {
    $('sun_receiver_city').addEventListener('change', () => {
      setError('sun_receiver_city', '');
      quote();
    });
    $('sun_weight').addEventListener('input', () => {
      setError('sun_weight', '');
      quote();
    });
  }

  /* ---------------- 附加服务开关 ---------------- */
  function bindChoices() {
    const pairs = [
      ['sun_fragile', 'fragile'],
      ['sun_insure', 'insure'],
      ['sun_urgent', 'urgent']
    ];
    pairs.forEach(([id, key]) => {
      const btn = $(id);
      btn.addEventListener('click', () => {
        state[key] = state[key] ? 0 : 1;
        btn.classList.toggle('sun_choice_active', Boolean(state[key]));
        btn.dataset.on = String(state[key]);
        if (key === 'urgent') btn.innerHTML = SUN.icon('bolt') + (state[key] ? '加急' : '不急');
        if (key === 'fragile' && state[key] && !state.insure) {
          state.insure = 1;
          $('sun_insure').classList.add('sun_choice_active');
          SUN.toast('易碎品建议同时保价，已自动勾选');
        }
        quote();
      });
    });
  }

  /* ---------------- 表单校验 ---------------- */
  function setError(id, message) {
    const box = document.querySelector(`.sun_error_text[data-for="${id}"]`);
    const input = $(id);
    if (box) box.textContent = message || '';
    if (input) input.classList.toggle('sun_input_err', Boolean(message));
  }

  const rules = {
    sun_sender_name: (v) => (v.length ? '' : '请填写寄件人姓名'),
    sun_sender_phone: (v) => (/^1[3-9]\d{9}$/.test(v) ? '' : '手机号格式不正确'),
    sun_sender_city: (v) => (v ? '' : '请选择寄件城市'),
    sun_sender_address: (v) => (v.length >= 4 ? '' : '详细地址至少 4 个字'),
    sun_receiver_name: (v) => (v.length ? '' : '请填写收件人姓名'),
    sun_receiver_phone: (v) => (/^1[3-9]\d{9}$/.test(v) ? '' : '手机号格式不正确'),
    sun_receiver_city: (v) => (v ? '' : '请选择收件城市'),
    sun_receiver_address: (v) => (v.length >= 4 ? '' : '详细地址至少 4 个字'),
    sun_weight: (v) => (Number(v) > 0 && Number(v) <= 100 ? '' : '重量需在 0.5-100kg 之间')
  };

  function validate() {
    let firstError = null;
    Object.keys(rules).forEach((id) => {
      const message = rules[id](String($(id).value || '').trim());
      setError(id, message);
      if (message && !firstError) firstError = id;
    });
    if (firstError) {
      $(firstError).focus();
      SUN.toast(rules[firstError](String($(firstError).value || '').trim()));
      return false;
    }
    return true;
  }

  /* ---------------- 运费试算 ---------------- */
  function quote() {
    clearTimeout(state.quoteTimer);
    state.quoteTimer = setTimeout(async () => {
      const weight = Number($('sun_weight').value);
      const dest = $('sun_receiver_city').value;
      if (!weight || !dest) return;

      try {
        const data = await SUN.fetch('/sun_quote/calc', {
          method: 'POST',
          body: { weight, dest, urgent: Boolean(state.urgent), fragile: Boolean(state.fragile) }
        });
        renderQuote(data, weight);
      } catch (err) {
        $('sun_quote_hint').textContent = err.message;
      }
    }, 350);
  }

  function renderQuote(data, weight) {
    const list = data.list || [];
    $('sun_quote_hint').textContent = data.relaxed ? data.message : '按当前条件实时计算';
    $('sun_quote_badge').textContent = data.weights.label;

    if (!list.length) {
      $('sun_quote_name').textContent = '暂无可用服务';
      $('sun_quote_price').textContent = '--';
      $('sun_quote_options').innerHTML = '';
      return;
    }

    // 若当前已选物流商仍在推荐列表中则保持，否则默认第一个
    let current = state.carrier ? list.find((c) => c.code === state.carrier.code) : null;
    if (!current) current = list[0];
    const price = Math.round((Number(current.base_price) + Math.max(0, weight - 1) * Number(current.price_per_kg)) * 100) / 100;

    $('sun_quote_name').textContent = `推荐 ${current.name}`;
    $('sun_quote_price').innerHTML = `¥${SUN.money(price)}<small> / ${weight}kg</small>`;
    $('sun_quote_tip').textContent = `${Number(current.delivery_days) <= 1 ? '次日达' : current.delivery_days + ' 天送达'} · 口碑 ${current.reputation} · ${data.weights.label}得分 ${current.score}`;

    state.carrier = { id: current.id, code: current.code, name: current.name, price };

    $('sun_quote_options').innerHTML = list.map((c) => `
      <button class="sun_choice_item" type="button" data-option="${SUN.escape(c.code)}"
        style="width:100%;justify-content:space-between;margin-bottom:0.5rem;height:auto;padding:0.625rem 0.875rem;
        ${c.code === current.code ? 'border-color:var(--sun_primary);background:var(--sun_primary_soft)' : ''}">
        <span>${SUN.escape(c.name)} <span class="sun_muted">${Number(c.delivery_days) <= 1 ? '次日达' : c.delivery_days + ' 天'} · 得分 ${c.score}</span></span>
        <span class="sun_price">¥${SUN.money(c.price)}</span>
      </button>`).join('');

    SUN.els('[data-option]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = list.find((c) => c.code === btn.dataset.option);
        if (target) {
          state.carrier = { id: target.id, code: target.code, name: target.name, price: target.price };
          renderQuote(data, weight);
        }
      });
    });
  }

  /* ---------------- 提交订单 ---------------- */
  async function submit() {
    if (!SUN.auth.isLogin()) {
      SUN.toast('请先登录后再寄件');
      setTimeout(() => {
        location.href = 'login.html?redirect=' + encodeURIComponent('send.html');
      }, 800);
      return;
    }
    if (!validate()) return;
    if (!state.carrier) {
      SUN.toast('请先完成运费试算');
      return;
    }

    const btn = $('sun_submit');
    btn.disabled = true;
    btn.textContent = '提交中…';
    try {
      const data = await SUN.fetch('/sun_orders', {
        method: 'POST',
        body: {
          carrier_id: state.carrier.id,
          sender_name: $('sun_sender_name').value.trim(),
          sender_phone: $('sun_sender_phone').value.trim(),
          sender_city: $('sun_sender_city').value,
          sender_address: $('sun_sender_address').value.trim(),
          receiver_name: $('sun_receiver_name').value.trim(),
          receiver_phone: $('sun_receiver_phone').value.trim(),
          receiver_city: $('sun_receiver_city').value,
          receiver_address: $('sun_receiver_address').value.trim(),
          weight: Number($('sun_weight').value),
          goods_type: $('sun_goods').value,
          fragile: state.fragile,
          insure: state.insure || state.fragile,
          remark: $('sun_remark').value.trim()
        }
      });
      SUN.toast(`下单成功：${data.order_no}，运费 ¥${SUN.money(data.price)}`);
      setTimeout(() => {
        location.href = 'orders.html?created=' + encodeURIComponent(data.order_no);
      }, 1400);
    } catch (err) {
      SUN.toast(err.message);
      btn.disabled = false;
      btn.textContent = '提交寄件订单';
    }
  }

  /* ---------------- 初始化 ---------------- */
  async function initCarriers() {
    try {
      const data = await SUN.fetch('/sun_carriers/list?page=1&size=20');
      state.carriers = data.list || [];
      const preset = SUN.qs('carrier');
      if (preset) {
        const found = state.carriers.find((c) => c.code === preset);
        if (found) state.carrier = { id: found.id, code: found.code, name: found.name, price: found.base_price };
      }
    } catch (err) {
      SUN.toast('物流商加载失败');
    }
  }

  function fillUser() {
    const user = SUN.auth.user();
    if (!user) return;
    if (!$('sun_sender_name').value) $('sun_sender_name').value = user.username || '';
    if (!$('sun_sender_phone').value) $('sun_sender_phone').value = user.phone || '';
  }

  document.addEventListener('DOMContentLoaded', async () => {
    await loadCities();
    bindCitySync();
    bindChoices();
    await initCarriers();
    fillUser();
    quote();

    $('sun_submit').addEventListener('click', submit);
    $('sun_copy_sender').addEventListener('click', () => {
      ['name', 'phone', 'city', 'address'].forEach((key) => {
        $('sun_receiver_' + key).value = $('sun_sender_' + key).value;
      });
      quote();
      SUN.toast('已复制寄件人信息');
    });

    SUN_AI.init({
      weight: () => Number($('sun_weight').value) || 1,
      onPick(carrier, parsed) {
        state.carrier = { id: carrier.id, code: carrier.code, name: '', price: carrier.price };
        if (parsed && parsed.weight) $('sun_weight').value = parsed.weight;
        if (parsed && parsed.dest) $('sun_receiver_city').value = parsed.dest;
        if (parsed && parsed.fragile) {
          state.fragile = 1;
          $('sun_fragile').classList.add('sun_choice_active');
        }
        quote();
      }
    });
  });
})();
