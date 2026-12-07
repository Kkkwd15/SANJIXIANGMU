/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * AI 智能寄件决策助手
 * 流程：自然语言 → LLM 提取结构化参数（后端代理，Key 不出后端）→ 本地加权算法计算最优 → 模板化话术
 * 降级：LLM 不可用时使用本地正则解析，保证无网也能演示完整闭环
 */

const { sun_success, sun_fail } = require('../utils/sun_response');
const { sun_carrier_all } = require('../models/sun_carrier_model');
const { sun_recommend } = require('../utils/sun_recommend');

const SUN_CITIES = [
  '北京', '上海', '广州', '深圳', '杭州', '成都', '武汉', '南京', '西安', '大连', '天津', '重庆',
  '苏州', '青岛', '宁波', '厦门', '合肥', '福州', '济南', '沈阳', '哈尔滨', '昆明', '南昌',
  '贵阳', '南宁', '海口', '兰州', '太原', '石家庄', '郑州', '长沙', '长春', '乌鲁木齐', '银川', '西宁', '拉萨'
];

const SUN_SYSTEM_PROMPT = `你是一个物流寄件参数提取器。请从用户的话中提取寄件需求，只输出一个 JSON 对象，不要输出任何解释文字。
JSON 字段：{"dest":"目的城市，未提及填 null","weight":数字(公斤)，未提及填 null,"urgent":true/false（是否要求次日达或更急）,"fragile":true/false（是否易碎或贵重）,"keyword":"cheap|fast|safe"（用户更在意便宜/快/安全）}
示例输入：我有3公斤衣服寄到杭州，明天必须到
示例输出：{"dest":"杭州","weight":3,"urgent":true,"fragile":false,"keyword":"fast"}`;

/** 本地正则解析（降级方案，也用于弥补 LLM 漏字段） */
function sun_local_parse(text) {
  const t = String(text || '');
  let dest = null;
  for (const city of SUN_CITIES) {
    if (t.includes(city)) {
      dest = city;
      break;
    }
  }
  let weight = null;
  const m = t.match(/(\d+(?:\.\d+)?)\s*(kg|KG|公斤|千克|斤)/);
  if (m) weight = m[3] === '斤' ? Number(m[1]) / 2 : Number(m[1]);

  const urgent = /(急|尽快|明天|今天|当天|次日|加急|马上|赶时间)/.test(t);
  const fragile = /(易碎|茶具|玻璃|陶瓷|瓷器|花瓶|红酒|显示器|镜片|精密|相框)/.test(t);

  let keyword = 'safe';
  if (/(便宜|省钱|最低|实惠|划算|预算|性价比)/.test(t)) keyword = 'cheap';
  else if (/(快|急|时效|明天|当天)/.test(t)) keyword = 'fast';

  return { dest, weight, urgent, fragile, keyword, source: 'local' };
}

function sun_extract_json(content) {
  const text = String(content || '').replace(/```json/gi, '').replace(/```/g, '');
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) return null;
  try {
    const obj = JSON.parse(match[0]);
    return typeof obj === 'object' ? obj : null;
  } catch (err) {
    return null;
  }
}

/** 调用硅基流动（OpenAI 兼容）接口 */
async function sun_call_llm(text) {
  const key = process.env.SILICONFLOW_API_KEY;
  if (!key) throw new Error('未配置 SILICONFLOW_API_KEY');
  const base = process.env.SILICONFLOW_BASE_URL || 'https://api.siliconflow.cn/v1';
  const model = process.env.SILICONFLOW_MODEL || 'deepseek-ai/DeepSeek-V4-Flash';

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);
  try {
    const resp = await fetch(`${base}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: SUN_SYSTEM_PROMPT },
          { role: 'user', content: text }
        ],
        temperature: 0.1,
        max_tokens: 200,
        stream: false
      }),
      signal: controller.signal
    });
    if (!resp.ok) {
      const detail = await resp.text();
      throw new Error(`LLM 接口 ${resp.status}：${detail.slice(0, 120)}`);
    }
    const json = await resp.json();
    const content = json && json.choices && json.choices[0] && json.choices[0].message
      ? json.choices[0].message.content
      : '';
    const parsed = sun_extract_json(content);
    if (!parsed) throw new Error('LLM 返回内容不是合法 JSON');
    return { parsed, model };
  } finally {
    clearTimeout(timer);
  }
}

/** 组装自然语言回复（价格与时效全部来自算法，不让模型编造） */
function sun_build_reply(parsed, topList, weights) {
  const top = Array.isArray(topList) ? topList : [];
  if (!top.length) return '暂时没有可推荐的物流商，请稍后重试。';
  const best = top[0];
  const lines = [];
  lines.push(`为你推荐「${best.name}」：预估 ${best.price} 元，${Number(best.delivery_days) <= 1 ? '次日可达' : best.delivery_days + ' 天送达'}，口碑 ${best.reputation} 分。`);

  const extra = [];
  if (parsed.fragile && Number(best.fragile_support) === 1) extra.push('已为你标注「保价」选项');
  if (!parsed.dest) extra.push('补上目的城市后结果会更准确');
  if (extra.length) lines.push(extra.join('，') + '。');

  if (top[1]) {
    const second = `${top[1].name} ${top[1].price} 元 / ${top[1].delivery_days} 天`;
    const third = top[2] ? `；${top[2].name} ${top[2].price} 元 / ${top[2].delivery_days} 天` : '';
    lines.push(`备选：${second}${third}。`);
  }
  lines.push(`当前按「${weights.label}」计算（成本 ${weights.w_cost} / 时效 ${weights.w_speed} / 口碑 ${weights.w_rep}）。`);
  return lines.join('');
}

// POST /api/sun_ai/advise  { text, weight }
async function advise(req, res) {
  const started = Date.now();
  const text = String((req.body && req.body.text) || '').trim();
  if (!text) return sun_fail(res, '请描述你的寄件需求', 1);
  if (text.length > 200) return sun_fail(res, '描述过长，请精简到 200 字以内', 1);

  const local = sun_local_parse(text);
  let llm = null;
  let source = 'local';
  let model = 'local-rule';
  let llmError = '';

  try {
    const result = await sun_call_llm(text);
    llm = result.parsed;
    model = result.model;
    source = 'llm';
  } catch (err) {
    llmError = err.message;
    console.warn('[sun][ai] LLM 调用失败，降级本地解析：', err.message);
  }

  const pick = (key) => {
    const a = llm ? llm[key] : undefined;
    if (a === null || a === undefined || a === '' || a === 'null') return local[key];
    return a;
  };

  const parsed = {
    dest: pick('dest'),
    weight: Number(pick('weight')) > 0 ? Number(pick('weight')) : Number((req.body && req.body.weight) || 1),
    urgent: Boolean(pick('urgent')),
    fragile: Boolean(pick('fragile')),
    keyword: String(pick('keyword') || local.keyword || 'safe')
  };

  const carriers = sun_carrier_all();
  const result = sun_recommend(carriers, parsed);

  sun_success(res, {
    reply: sun_build_reply(parsed, result.list, result.weights),
    parsed,
    weights: result.weights,
    relaxed: result.relaxed,
    top3: result.list,
    source,
    model,
    elapsed_ms: Date.now() - started,
    llm_error: llmError
  });
}

module.exports = { advise, sun_local_parse };
