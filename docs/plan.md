# 菜鸟物流网站模仿与制作（移动端）— 项目实施规划

> 说明：本文是实施前的规划稿，最终落地情况以 `README.md` 为准（前台实现 11 页、后台 6 页，接口按规划全部实现并额外补充后台新增接口）。

> 姓名：孙宁 ｜ 学号：24001011016 ｜ 端：移动端 ｜ 后端路径：A（Express + SQLite）｜ 端口：9016
> 依据：《高级网页设计I 三级项目实验指导书》《项目说明.docx》《其他说明.docx》
> 目标：对齐 20 项评分标准（20×5=100），并落地「AI 智能寄件决策助手 + 多因子加权推荐算法」这一自有创新点。

---

## 一、总体目标与硬性约束

| 约束 | 内容 | 落地方式 |
| --- | --- | --- |
| 端 | 移动端，不要求响应式 | 750 设计稿 + `vw/rem`，`max-width:750px` 居中，底部 tabbar 固定 + `env(safe-area-inset-bottom)` |
| 页面 | 前台 ≥8 页，含首页/列表/详情/登录/注册/我的 | 规划 10 页前台 + 6 页后台 |
| 接口 | ≥5 个，必含列表、详情、搜索 | 规划 24 个接口，统一 `{code,message,data}` |
| 实体 | ≥3 个，后台 CRUD + 搜索 + 分页 | 5 张表，后台管理 4 个实体 |
| 效果 | JS ≥6 个、动画 ≥3 处（canvas/transition/animation ≥2 种） | 10 个 JS 效果 + 4 处动画（3 种全覆盖） |
| LLM | 真实调用 ≥1 项功能 | 后端代理硅基流动 API，前端零密钥；失败自动降级本地解析 |
| 禁用 | Vue/React/jQuery/Bootstrap/UI 库/CDN | 纯原生 ES6+；ECharts 不引入（自绘 canvas 图表） |
| 命名 | 以本人姓/名拼音开头 | 类名/ID/变量/函数/表名/接口统一 `sun_` 前缀 |
| 样式 | 全站共用同一外部 CSS，文件名为姓名全拼 | `frontend/css/sunning.css`（唯一主样式，含后台样式） |
| 资源 | 图片/图标/字体全本地，禁带文字截图 | 自绘 SVG 素材 + 本地 SVG sprite 图标（可选 woff2 图标字体） |

---

## 二、关键决策（含理由）

1. **后端路径选 A，数据库用 SQLite（`node:sqlite`，Node 内置）**
   - 指导书明确允许「MySQL / SQLite」，SQLite 属真实数据库，不扣「路径 C 未用真实库」2 分。
   - 本机未安装 MySQL（已验证），`node:sqlite` 已验证可用，零安装、零配置、可离线答辩。
   - 建库脚本 `backend/db/sun_schema.sql` + `sun_seed.sql`，`npm run db:init` 一键重建 → 满足"数据库文档可重建 + 测试数据"。
   - 现有 `mysql2` 依赖与 `database.html` 数据库连接页**移除**（属无关文件，按目录规范要扣分）。
   - README 注明运行要求：Node ≥ 22.5（本机 v23.9.0）。
2. **LLM 走后端代理**（禁止前端直连）：`Key` 只存 `backend/.env`，前端只调 `/api/sun_ai/advise`。
3. **图表自绘 canvas**：规避 ECharts 本地文件下载与 CDN 风险，数据仍来自统计接口，符合"图表由接口真实数据驱动"。
4. **AI 只做"意图理解"，价格/推荐由本地算法计算**：避免 LLM 幻觉报价，作为答辩加分点。
5. **删除 `database.html` 及其 css/js/controller/routes**：它演示的是"用前端输入的账号连 MySQL"，与项目功能无关，且把数据库凭据暴露到前端，属明确扣分项。
6. **`*.docx` 加入 `.gitignore`**：`其他说明.docx` 内含明文 API Key，绝不能入库；同时建议在硅基流动后台重置该 Key。

---

## 三、信息架构与页面清单

### 3.1 前台（10 页，移动端）

| # | 文件 | 名称 | 层级 | 主要功能 | 主要接口 |
| --- | --- | --- | --- | --- | --- |
| 1 | `index.html` | 首页 | 一级 | 顶部定位+搜索、轮播（自动/手势）、快捷入口九宫格、热门服务卡片、公告跑马灯、AI 助手入口、底部 tabbar | `/api/sun_carriers/list`、`/api/sun_notice/list` |
| 2 | `list.html` | 寄件服务列表 | 二级 | 分类 tab（全部/经济/特快/大件）、排序（价格/时效/口碑）、卡片列表、分页/上拉加载、骨架屏 | `/api/sun_carriers/list` |
| 3 | `detail.html` | 服务详情 | 三级 | `?id=` 取参、价格表、时效说明、服务承诺、常见问题、相关推荐、去寄件 | `/api/sun_carriers/detail`、`/recommend` |
| 4 | `track.html` | 物流查询 | — | 单号输入+本地历史、canvas 扫描动效、时间轴轨迹、异常状态提示 | `/api/sun_track/query` |
| 5 | `send.html` | 在线寄件 | — | 寄件/收件表单、省市级联、重量/物品/保价、实时运费试算、**AI 帮我选**悬浮按钮+对话面板、提交生成订单 | `/api/sun_quote/calc`、`/api/sun_ai/advise`、`/api/sun_orders` |
| 6 | `search.html` | 搜索结果 | — | 关键词搜索、搜索历史（localStorage）、热门词、结果高亮、空状态 | `/api/sun_search` |
| 7 | `login.html` | 登录 | — | 手机号/密码校验、图形验证码（canvas+接口）、记住我、token 保持 | `/api/sun_captcha`、`/api/sun_auth/login` |
| 8 | `register.html` | 注册 | — | 用户名/手机号/邮箱正则校验、密码强度条、密码加密提交 | `/api/sun_auth/register` |
| 9 | `profile.html` | 我的 | 必选 | 用户信息、订单统计、我的订单、我的收藏、设置、退出、**管理端入口（含后台首页地址）** | `/api/sun_auth/me`、`/api/sun_orders/my` |
| 10 | `about.html` | 关于/帮助 | 自选 | 平台介绍、常见问题手风琴、客服入口、版本信息 | 静态 + `/api/sun_health` |

> 附加页（时间允许）：`orders.html` 我的订单（状态 tab + 分页 + 详情弹层，同样通过 URL 传参进入 `detail.html?no=` 的订单详情分支）。
> 说明：首页为「高精度还原」重点页（菜鸟裹裹首页结构），`send.html` / `profile.html` 为原创扩展页，报告中标注还原/原创比例。

### 3.2 后台（6 页，独立计入，同样移动端宽度）

| # | 文件 | 名称 | 功能 |
| --- | --- | --- | --- |
| 1 | `admin/login.html` | 管理员登录 | 复用登录接口（`role=admin` 校验），失败锁定提示 |
| 2 | `admin/index.html` | **管理端首页/仪表盘** | 4 个统计卡片 + 2 个 canvas 图表（近 7 日寄件量折线、物流商占比柱状）+ 最新订单列表 |
| 3 | `admin/orders.html` | 订单管理 | 列表/搜索（单号、收件人）/状态筛选/分页/新增/编辑/删除/改状态 |
| 4 | `admin/carriers.html` | 物流商管理 | 列表/搜索/分页/增删改（基础价、续重价、时效、口碑、是否支持易碎） |
| 5 | `admin/users.html` | 用户管理 | 列表/搜索/分页/编辑（角色、状态）/禁用/删除 |
| 6 | `admin/stations.html` | 网点管理 | 列表/城市搜索/分页/增删改 |
| — | `admin/js/sun_admin.js` | 后台公共脚本 | 鉴权拦截、请求封装、抽屉表单、分页组件、图表绘制 |

**管理端入口（用户明确要求）**：`profile.html` 的「设置 / 更多」区新增一张卡片，标题「管理端」，副标题直接显示后台首页地址 `http://localhost:9016/admin/index.html`；点击时读取 `localStorage.sun_token` 与 `sun_role`：
- 未登录或非 admin → 跳 `admin/login.html?redirect=/admin/index.html`
- 已是 admin → 直接进 `admin/index.html`
后台所有页面 `<script>` 首行做鉴权自检，无 token 立即重定向（防"未登录直接进入后台"扣分）。

---

## 四、目录结构（最终态）

```
高级网页三级项目/
├── frontend/
│   ├── index.html  list.html  detail.html  track.html  send.html  search.html
│   ├── login.html  register.html  profile.html  orders.html  about.html
│   ├── admin/{login,index,orders,carriers,users,stations}.html
│   ├── css/sunning.css                 # 唯一外部样式（前台+后台）
│   ├── js/
│   │   ├── sun_common.js               # fetch 封装、token/401 拦截、tabbar、格式化
│   │   ├── sun_index.js  sun_list.js  sun_detail.js  sun_track.js
│   │   ├── sun_send.js   sun_ai.js    sun_search.js  sun_auth.js
│   │   ├── sun_profile.js  sun_orders.js  sun_about.js
│   │   └── admin/sun_admin.js  sun_admin_orders.js  sun_admin_carriers.js
│   │        sun_admin_users.js  sun_admin_stations.js  sun_admin_chart.js
│   ├── data/sun_cities.json            # 省市级联、热门城市
│   ├── fonts/sunning-iconfont.css      # 本地图标字体（或字符映射）
│   └── images/  # 自绘 SVG：logo、3 张 banner、10 服务图标、空状态、头像、sunning-icons.svg（sprite）
├── backend/
│   ├── app.js                          # 静态托管 + 路由挂载 + 404 + 错误中间件
│   ├── config/sun_db.js                # node:sqlite 连接、query/run 封装
│   ├── db/sun_schema.sql  sun_seed.sql  sun_vibe.db(忽略)
│   ├── models/  sun_user_model.js  sun_carrier_model.js  sun_order_model.js
│   │            sun_station_model.js  sun_track_model.js  sun_stat_model.js
│   ├── controllers/ sun_auth_controller.js  sun_carrier_controller.js
│   │                sun_order_controller.js  sun_track_controller.js
│   │                sun_station_controller.js  sun_search_controller.js
│   │                sun_quote_controller.js  sun_ai_controller.js
│   │                sun_admin_controller.js  sun_stat_controller.js  sun_captcha_controller.js
│   ├── routes/ sun_auth_routes.js  sun_carrier_routes.js  sun_order_routes.js
│   │           sun_track_routes.js  sun_station_routes.js  sun_search_routes.js
│   │           sun_quote_routes.js  sun_ai_routes.js  sun_admin_routes.js  sun_captcha_routes.js
│   ├── middleware/ sun_auth.js（401 拦截）  sun_admin_guard.js  sun_error.js  sun_logger.js
│   ├── utils/ sun_response.js  sun_token.js  sun_password.js  sun_captcha.js
│   │          sun_recommend.js  sun_validate.js  sun_paginate.js
│   └── .env / .env.example
├── docs/
│   ├── prompt.md                       # 提示词记录 ≥10 条
│   ├── interface.md                    # 接口文档（请求/响应示例）
│   ├── database.md                     # 建表 SQL + 测试数据 + 重建步骤
│   └── reference/                      # 参考截图（还原依据，答辩用）
├── agents.md  README.md
```

---

## 五、数据模型（5 张表，`sun_` 前缀）

| 表 | 关键字段 | 说明 |
| --- | --- | --- |
| `sun_user` | id, username(唯一), password_hash, salt, phone(唯一), email, avatar, role('user'/'admin'), status, created_at | 密码 `crypto.scrypt` 加盐哈希（高阶功能①） |
| `sun_carrier` | id, name, code, logo, category('经济'/'特快'/'大件'), base_price, price_per_kg, delivery_days, reputation, fragile_support, support_cities, intro, status, created_at | 算法数据源，前台列表/详情、后台 CRUD |
| `sun_order` | id, order_no(唯一), user_id→sun_user, carrier_id→sun_carrier, sender_name/phone/city/address, receiver_*, weight, goods_type, fragile, insure, price, status('待揽收/运输中/已签收/已取消'), created_at, updated_at | 后台 CRUD 主体，仪表盘数据源 |
| `sun_station` | id, name, city, district, address, phone, business_hours, lng, lat | 网点管理 + 首页附近网点 |
| `sun_track` | id, order_no, node_desc, node_city, node_time, node_status | 轨迹查询（一单多节点） |

- 关联：`sun_order.user_id → sun_user.id`、`sun_order.carrier_id → sun_carrier.id`、`sun_track.order_no → sun_order.order_no`。
- 种子数据：10 家物流商、8 个用户（1 admin）、30 条订单（覆盖 4 种状态、近 7 天分布）、12 个网点、5 单完整轨迹（每单 4–6 节点）。
- 导出：`docs/database.md` 内含按执行顺序的建表 + INSERT；`mysqldump`/`.sqlite` 导出文件放 `docs/`。

---

## 六、接口清单（24 个，统一 `{code,message,data}`，`code=0` 成功）

| 分类 | 方法 | 路径 | 说明 |
| --- | --- | --- | --- |
| 基础 | GET | `/api/sun_health` | 服务自检 |
| 列表★ | GET | `/api/sun_carriers/list?page=1&size=10&category=&sort=` | 分页 `{total,page,size,list}` |
| 详情★ | GET | `/api/sun_carriers/detail?id=3` | 单条完整数据 |
| 搜索★ | GET | `/api/sun_carriers/search?kw=&page=1` | 关键词 + 分页 |
| 搜索 | GET | `/api/sun_search?kw=&page=1` | 全站搜索（物流商/网点/订单号） |
| 推荐 | GET | `/api/sun_carriers/recommend?id=3` | 相关推荐 3 条 |
| 运费 | POST | `/api/sun_quote/calc` | `{weight,dest,urgent,fragile,keyword}` → Top3 加权结果 |
| AI | POST | `/api/sun_ai/advise` | `{text,weight?}` → LLM 抽参 + 算法推荐 + 话术 |
| 轨迹 | GET | `/api/sun_track/query?no=` | 轨迹时间轴 |
| 网点 | GET | `/api/sun_stations/list?city=&page=` | 网点列表 |
| 公告 | GET | `/api/sun_notice/list` | 首页跑马灯 |
| 验证码 | GET | `/api/sun_captcha` | SVG 图形验证码（高阶功能②） |
| 注册 | POST | `/api/sun_auth/register` | 唯一性校验 + 加密入库 |
| 登录 | POST | `/api/sun_auth/login` | 返回 `token` + 用户信息 + role |
| 当前用户 | GET | `/api/sun_auth/me` | 需 token，登录态保持 |
| 我的订单 | GET | `/api/sun_orders/my?page=&status=` | 需 token |
| 下单 | POST | `/api/sun_orders` | 需 token，自动算价 + 生成单号 |
| 订单详情 | GET | `/api/sun_orders/detail?id=` | 需 token，校验归属 |
| 收藏 | GET/POST/DELETE | `/api/sun_favorites` | localStorage + 表双写（可选） |
| 统计 | GET | `/api/sun_admin/stat/overview` | 仪表盘 4 卡片 + 2 图表数据 |
| 后台订单 | GET/POST/PUT/DELETE | `/api/sun_admin/orders[/:id]` | 搜索/分页/增删改，需 admin |
| 后台物流商 | GET/POST/PUT/DELETE | `/api/sun_admin/carriers[/:id]` | 需 admin |
| 后台用户 | GET/PUT/DELETE | `/api/sun_admin/users[/:id]` | 需 admin |
| 后台网点 | GET/POST/PUT/DELETE | `/api/sun_admin/stations[/:id]` | 需 admin |

- ★ = 评分硬性要求的三类接口（列表/详情/搜索）。
- 鉴权：`Authorization: Bearer <token>`；token = `base64url(payload).HMAC-SHA256(secret)`，payload 含 `id/role/exp`（24h）。
- 401 统一返回 `{code:401,message:'未登录或登录已过期',data:null}`，前端 `sun_common.js` 拦截 → 跳 `login.html?redirect=`。

---

## 七、核心算法（创新点，答辩重点）

`backend/utils/sun_recommend.js`，纯函数，输入 `{weight, dest, urgent, fragile, keyword}` + 物流商数据，输出 Top3。

1. **硬约束过滤**：`urgent → delivery_days ≤ 1`；`fragile → fragile_support = 1`；`dest` 不在 `support_cities` 则剔除；结果为空时返回「无完全匹配，以下为相近推荐」（去掉硬约束重算）。
2. **总价**：`price = base_price + max(0, weight-1) * price_per_kg`。
3. **归一化**：`costScore = 1-(price-minPrice)/(maxPrice-minPrice)`（`maxPrice==minPrice` 时取 1）；`speedScore = 1/delivery_days`；`repScore = reputation/5`。
4. **动态权重**（依语义词判断意图）：
   - 价格敏感（便宜/省钱/预算）`w=(0.7,0.1,0.2)`
   - 时效敏感（急/明天/当天）`w=(0.2,0.6,0.2)`
   - 平衡/易碎/安全 `w=(0.3,0.3,0.4)`
5. **加权求和** `score = w_cost*costScore + w_speed*speedScore + w_rep*repScore`，降序取 Top3，返回每项的 `price / deliveryDays / 得分明细`。
6. 前端展示"为什么推荐它"（分项得分小条形图），`console.table` 打印明细供答辩演示；后端同步 `sun_logger` 记录，可解释、非硬编码。

---

## 八、LLM 接入（硅基流动）

- **入口**：首页 AI 卡片 + `send.html` 悬浮按钮（呼吸灯 `animation`），点击上滑面板（`transition` `translateY`）。
- **调用链**：前端 `POST /api/sun_ai/advise {text}` → 后端 `https://api.siliconflow.cn/v1/chat/completions`，`model: deepseek-ai/DeepSeek-V4-Flash`。
- **System Prompt**（只输出 JSON）：
  `你是物流参数提取器。从用户话中提取 {"dest":"城市","weight":数字,"urgent":true/false,"fragile":true/false,"keyword":"cheap|fast|safe"}，缺失填 null，只输出 JSON，不要解释。`
- **后端处理**：提取首个 `{...}` → `JSON.parse` 容错 → 与表单已知值合并（表单优先） → 调 `sun_recommend` → 组装话术 `reply`（模板化，不让模型编价格） → 返回 `{parsed, top3, reply, source:'llm'|'local'}`。
- **降级策略**：超时 6s / 无 key / 解析失败 → 本地正则词表（城市列表、`\d+(\.\d+)?\s*(kg|公斤|斤)`、急/明天/便宜/易碎关键词）解析，`source:'local'`，前端仍展示完整推荐。**保证无网也能演示闭环。**
- **前端展示**：对话气泡逐条打字机效果，推荐卡片含「约 12 元 / 次日达 / 口碑 4.8」+「去寄件」按钮 → `send.html?carrier=sf&weight=3`。
- **密钥管理**：`backend/.env` 中 `SILICONFLOW_API_KEY=`，`.env` 已 gitignore；提供 `.env.example`；报告中说明"Key 由后端环境变量读取，前端不可见"。
- **提示词记录**：`docs/prompt.md` ≥10 条（时间/模型/提示词全文/产出/我做的修改），含 3 次失败→优化过程。

---

## 九、交互效果与动画矩阵

| # | 类型 | 效果 | 触发 | 位置 |
| --- | --- | --- | --- | --- |
| 1 | JS | 轮播图（自动+手势滑动+指示点） | autoplay / touch / click | 首页、详情图集 |
| 2 | JS | tab 选项卡 | click | 列表分类、订单状态 |
| 3 | JS | 滚动监听（搜索栏吸顶、tabbar 高亮、返回顶部） | scroll | 全站 |
| 4 | JS | localStorage（搜索历史、收藏、token、最近查询单号） | 读写 | 搜索/我的/登录 |
| 5 | JS | 表单校验（正则+实时提示+密码强度） | input/submit | 登录/注册/寄件/后台 |
| 6 | JS | 搜索过滤 + 防抖 | input | 搜索页/列表排序 |
| 7 | JS | 分页与上拉加载更多 | click/scroll | 列表/订单 |
| 8 | JS | 图形验证码 canvas 绘制与点击刷新 | click | 登录 |
| 9 | JS | 省市级联地址选择器 | change | 寄件 |
| 10 | JS | AI 对话渲染（模板字符串 innerHTML + 打字机） | submit | 寄件/首页 |
| 11 | 动画 | **canvas**：首页粒子物流光点动画（复用重构现有代码） | 加载 + rAF | 首页 |
| 12 | 动画 | **transition**：卡片按压/上滑面板/骨架屏淡入 `0.3s ease` | hover/touch | 全站 |
| 13 | 动画 | **animation**：AI 悬浮按钮呼吸灯 `1.5s ease-in-out infinite` | 自动 | 寄件/首页 |
| 14 | 动画 | **canvas**：查询页扫描环 + 仪表盘图表绘制动画 | click/进入 | 查询/后台 |

> 覆盖 canvas + transition + animation 三种，超过"至少 2 种"的要求。

---

## 十、现有代码改造清单

| 现有文件 | 处置 |
| --- | --- |
| `frontend/index.html` | 重写为移动端首页（保留 canvas 粒子思路） |
| `frontend/database.html` + `css/sun_database.css` + `js/sun_database.js` | **删除**（无关文件 + 凭据暴露风险） |
| `frontend/css/sun_index.css` | 并入/重命名为 `css/sunning.css`（全站唯一） |
| `frontend/js/sun_index.js` | 重构后保留 canvas 动画部分 |
| `backend/controllers/sun_db_controller.js`、`routes/sun_db_routes.js`、`config/sun_db.js` | 删除前两者；`config/sun_db.js` 改为 `node:sqlite` 封装 |
| `backend/package.json` | 移除 `mysql2`/`dotenv`? 保留 `dotenv`（读 .env），加 `db:init`、`start` 脚本 |
| `backend/sun_interface.md` / `sun_database.md` | 迁移合并到 `docs/interface.md`、`docs/database.md` |
| `readme.md` | 重写为 `README.md`（项目概况/技术架构/运行步骤/接口与页面索引），补 Node 版本要求 |
| 新增 `.gitignore` 项 | `*.docx`、`backend/db/*.db`、`docs/reference/` 可选 |

---

## 十一、实施阶段与提交计划（Conventional Commits，≥12 次提交）

| 阶段 | 产出 | 建议提交信息 |
| --- | --- | --- |
| P0 清理与规范 | 删除无关文件、`agents.md`、`README.md`、`.gitignore`、`.env.example`、目录骨架 | `chore: 初始化移动端项目骨架与规范文件` |
| P1 数据层 | `sun_schema.sql`、`sun_seed.sql`、`sun_db.js`、`db:init` 脚本、`docs/database.md` | `feat(db): 建立 SQLite 五表结构与种子数据` |
| P2 接口层 | 统一响应/鉴权/加密/验证码/分页工具；物流商列表·详情·搜索；登录注册 | `feat(api): 物流商接口与登录注册鉴权接口` |
| P3 移动端骨架 | `sunning.css` 设计令牌（色板/字号/间距/圆角）、公共头尾、tabbar、图标 sprite、素材 SVG | `feat(ui): 移动端公共样式与本地图标资源` |
| P4 前台页面（分 3 次提交） | 首页+轮播+canvas；列表+详情+URL 传参；查询+寄件+搜索 | `feat(page): ...` |
| P5 我的与登录态 | profile（**含管理端入口**）、orders、login/register、token 保持与 401 拦截 | `feat(auth): 个人中心与管理端入口` |
| P6 后台 | admin 6 页、4 实体 CRUD+搜索+分页、鉴权守卫、仪表盘图表 | `feat(admin): 后台四实体管理与仪表盘` |
| P7 AI 与算法 | `sun_recommend.js`、`/api/sun_quote/calc`、`/api/sun_ai/advise`、前端 AI 面板、降级 | `feat(ai): 智能寄件决策助手与加权推荐算法` |
| P8 文档与自查 | `docs/prompt.md`（≥10）、`docs/interface.md`、导出 SQL、全项自查、`README` 完善 | `docs: 补充提示词/接口/数据库文档` |
| P9 发布 | `git remote add origin https://github.com/Kkkwd15/SANJIXIANGMU.git` → push（公开） | `chore: 发布至 GitHub` |

> 注意：当前仓库**未配置 remote**，需在 P9 补；禁止一次性 push，每阶段至少一次提交。

---

## 十二、验收自查（对照 20 项评分）

| 项 | 自查动作 |
| --- | --- |
| 1 页面数 | 前台 10 页 + 后台 6 页；每页含 `viewport`、header/main/footer、无 404 链接 |
| 2 目录 | 前后端分离、全英文命名、`index.html` 为首页、README 含运行步骤、无 node_modules/无关文件 |
| 3 规范 | 全站 `sun_` 前缀命名；`agents.md` 含命名/目录/代码风格；每个 html/css/js 头部注释含姓名·学号·时间 |
| 4 相似度 | `docs/reference/` 存菜鸟 APP 首页截图；报告说明"还原首页 + 原创扩展页" |
| 5 美观 | 统一 8pt 间距体系、主色/辅助色/灰阶 3 级、字号 6 级、卡片圆角统一、无错位 |
| 6 资源 | `grep -r "http" frontend` 仅剩接口地址；图标 ≥12 处；无文字截图 |
| 7 列表详情 | 列表 Flex/Grid；详情 `location.search` 取 id；详情字段 > 列表 |
| 8 JS 效果 | 10 个，逐个截图存 `docs/screenshots/` |
| 9 动画 | 4 处，报告标注触发条件/时长/缓动 |
| 10 接口 | 24 个，`Network` 截图 + `docs/interface.md` 请求响应示例 |
| 11 登录 | token 保持刷新不掉；scrypt 加密 + 图形验证码双高阶 |
| 12 后台 | 清 `localStorage` 后访问 `/admin/index.html` 必须跳登录；4 实体 CRUD 全跑通 |
| 13 图表 | 断开接口看是否空白（证明非写死）；保留 Network 截图 |
| 14 LLM | 拔网/改错 Key 演示降级；成功时截图请求与响应 |
| 15 文档 | 提示词 ≥10 条、接口示例齐全、SQL 可重建（删库重跑 `npm run db:init` 验证） |
| 16 视频/报告 | 1–3 分钟真实录制：首页→列表→详情→登录→我的→管理端入口→后台 CRUD→仪表盘→AI 闭环 |
| 17 发布 | 公开仓库、提交 ≥12 次、`git log --oneline` 规范 |
| 18 扩展 | canvas 自绘图表 + 加权推荐算法 + AI 意图解析 + 轨迹时间轴（4 项） |
| 19 创新 | AI 决策助手解决"选哪家快递"真实痛点，报告写明价值 |
| 20 答辩 | 能现场讲：URL 传参、token 鉴权、算法权重、LLM 降级、图表数据来源 |

---

## 十三、风险与规避

| 风险 | 影响 | 规避 |
| --- | --- | --- |
| 硅基流动额度用尽/网络不通 | AI 演示失败 | 后端 6s 超时 + 本地正则降级，`source` 字段区分；提前跑通并录制 |
| `node:sqlite` 实验特性警告 | 答辩观感 | README 注明 Node ≥22.5；启动日志静音 `--no-warnings` 可选；保留 `db:init` 一键重建 |
| 素材被判"带文字截图" | 资源项扣分 | 全部自绘 SVG（几何/渐变），文字一律 HTML |
| 图标字体生成需要 fonttools | 图标方案受阻 | 主方案本地 SVG sprite（`<use>`），`fonts/` 保留 iconfont css 映射；不依赖网络 |
| 页面相似度无参考图 | 扣 3 分 | 需你提供菜鸟 App 首页/寄件页/我的 3 张截图存入 `docs/reference/`；缺失则改走"原创原型稿"并在报告声明 |
| 中文文件名交付物与"禁汉字文件名"冲突 | 目录项扣分 | 项目内一律英文（`docs/prompt.md` 等），提交时另存为 `24001011016-孙宁-prompt.md` |
| 后端 Key 泄露 | 安全与合规 | `.env` gitignore + `*.docx` gitignore；建议重置已外泄的 Key |

---

## 十四、待你确认的 3 个决策点

1. **数据库**：确认走路径 A + SQLite（零安装，推荐）；若你坚持 MySQL，需先安装 MySQL 服务并改回 `mysql2`（本地当前未安装）。
2. **页面相似度**：确认「还原菜鸟 App 首页 + 原创扩展」路线，并由你提供 3 张参考截图；或改为「全原创原型稿」。
3. **旧文件**：确认删除 `database.html` 及其 css/js/controller/routes（无关文件 + 暴露数据库凭据）。

确认后我按 P0→P9 顺序实施，每阶段结束给出可运行验证方式（`node app.js` + 页面/接口自测），不一次性铺完。
