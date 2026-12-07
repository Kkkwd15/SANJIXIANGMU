/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 核心算法：基于多因子加权的「时效-成本-口碑」最优推荐
 * 1) 硬约束过滤（时效 / 易碎 / 覆盖城市）
 * 2) min-max 归一化（消除量纲）
 * 3) 依用户意图动态调整权重（价格敏感 / 时效敏感 / 平衡）
 * 4) 加权求和排序取 Top3，并输出分项得分用于「可解释」展示
 */

/** 计算总运费：首重价 + 续重单价 × (重量 - 1) */
function sun_calc_price(carrier, weight) {
  const w = Math.max(0.5, Number(weight) || 1);
  const extra = Math.max(0, w - 1);
  return Math.round((Number(carrier.base_price) + extra * Number(carrier.price_per_kg)) * 100) / 100;
}

/** 按意图识别权重 */
function sun_pick_weights(keyword) {
  const kw = String(keyword || '').toLowerCase();
  if (/cheap|便宜|省钱|划算|预算|低价/.test(kw)) {
    return { key: 'cheap', label: '价格优先', w_cost: 0.7, w_speed: 0.1, w_rep: 0.2 };
  }
  if (/fast|急|明天|今天|当天|尽快|时效/.test(kw)) {
    return { key: 'fast', label: '时效优先', w_cost: 0.2, w_speed: 0.6, w_rep: 0.2 };
  }
  return { key: 'safe', label: '综合平衡', w_cost: 0.3, w_speed: 0.3, w_rep: 0.4 };
}

function sun_support_city(carrier, dest) {
  if (!dest) return true;
  const text = String(carrier.support_cities || '');
  if (text.includes('全国')) return true;
  return text.split(',').map((s) => s.trim()).some((c) => c === dest || dest.includes(c) || c.includes(dest));
}

/**
 * @param {Array} carriers 物流商数组
 * @param {Object} need { weight, dest, urgent, fragile, keyword }
 */
function sun_recommend(carriers, need = {}) {
  const weight = Number(need.weight) > 0 ? Number(need.weight) : 1;
  const weights = sun_pick_weights(need.keyword || (need.urgent ? 'fast' : need.fragile ? 'safe' : ''));
  const list = (carriers || []).filter((c) => c.status !== 0);

  const withPrice = list.map((c) => ({ ...c, price: sun_calc_price(c, weight) }));

  // 第 1 步：硬约束过滤
  const strict = withPrice.filter((c) => {
    if (need.urgent && Number(c.delivery_days) > 1) return false;
    if (need.fragile && Number(c.fragile_support) !== 1) return false;
    return sun_support_city(c, need.dest);
  });

  const relaxed = strict.length === 0;
  const candidates = relaxed ? withPrice : strict;

  if (candidates.length === 0) {
    return { list: [], weights, relaxed: true, message: '暂无可推荐的物流商，请稍后重试' };
  }

  // 第 2 步：归一化
  const prices = candidates.map((c) => c.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);

  const scored = candidates.map((c) => {
    const costScore = maxPrice === minPrice ? 1 : 1 - (c.price - minPrice) / (maxPrice - minPrice);
    const speedScore = 1 / Math.max(1, Number(c.delivery_days));
    const repScore = Math.min(1, Number(c.reputation) / 5);
    const score = weights.w_cost * costScore + weights.w_speed * speedScore + weights.w_rep * repScore;
    return {
      ...c,
      scores: {
        cost: Number(costScore.toFixed(4)),
        speed: Number(speedScore.toFixed(4)),
        rep: Number(repScore.toFixed(4))
      },
      score: Number(score.toFixed(4))
    };
  });

  // 第 3 步：排序取 Top3
  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, 3).map((c) => ({
    ...c,
    reason: sun_build_reason(c, need, weights)
  }));

  return {
    list: top,
    weights,
    relaxed,
    message: relaxed ? '暂无完全符合的选项，以下是相近推荐' : '已为你按综合得分排序'
  };
}

/** 生成可解释的推荐理由 */
function sun_build_reason(c, need, weights) {
  const parts = [`预估 ${c.price} 元`];
  parts.push(Number(c.delivery_days) <= 1 ? '次日达' : `${c.delivery_days} 天送达`);
  if (need.fragile && Number(c.fragile_support) === 1) parts.push('支持易碎品保价');
  parts.push(`口碑 ${c.reputation}`);
  parts.push(`${weights.label}权重下得分 ${c.score}`);
  return parts.join('，');
}

module.exports = { sun_recommend, sun_calc_price, sun_pick_weights };
