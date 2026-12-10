# 菜鸟物流网站（PC 端）— 模仿与制作

> 姓名：孙宁 ｜ 学号：24001011016 ｜ 课程：高级网页设计 I 三级项目
> 端：PC 端 ｜ 后端路径：A（Node.js + Express + SQLite 真实数据库） ｜ 端口：9016
> 发布地址：https://github.com/Kkkwd15/SANJIXIANGMU

## 一、项目概况

本项目以菜鸟集团官网 cainiao.com 为模仿对象（蓝色企业风格），使用**原生 HTML5 + CSS3 + ES6** 与 **Node.js + Express + SQLite** 实现一个完整的PC 端物流服务平台，包含前台 11 个页面与后台管理端 6 个页面。

核心功能：

- **在线寄件**：寄件/收件表单、省市级联、表单校验、实时运费试算、下单
- **物流查询**：单号查询、canvas 扫描动效、轨迹时间轴、查询历史（localStorage）
- **寄件服务**：分类选项卡、价格/时效/口碑排序、分页、服务详情（URL 传参）
- **AI 智能寄件决策助手**：自然语言 → LLM 提取参数 → 本地多因子加权算法 → Top3 推荐（含分项得分解释）
- **个人中心**：登录态保持、订单统计、「我的订单」、**管理端入口**
- **后台管理**：仪表盘（接口驱动的 canvas 图表）、订单/物流商/用户/网点四实体 CRUD + 搜索 + 分页，未登录访问一律 401
- **登录注册**：图形验证码（SVG）、密码 pbkdf2 加盐哈希、令牌鉴权与 401 统一拦截

## 二、技术架构

| 层 | 技术选型 |
| --- | --- |
| 表现层 | 原生 HTML5 语义化标签、CSS3（Flex/Grid、变量、transition、animation）、ES6+ |
| 交互层 | 原生 `fetch` 封装、`addEventListener`、`localStorage`、`canvas` 2D |
| 应用层 | Node.js 18+（本项目在 v23.9 验证）、Express 4、MVC 分层（routes/controllers/models/utils/middleware） |
| 数据层 | SQLite（Node 内置 `node:sqlite`），建表脚本 + 种子数据脚本，可一键重建 |
| AI 能力 | 硅基流动 OpenAI 兼容接口（`deepseek-ai/DeepSeek-V4-Flash`），**后端代理调用**，失败自动降级本地规则引擎 |

禁止项自查：未使用 Vue / React / jQuery / Bootstrap / 任何 UI 框架；未使用 CDN，图标、插画、头像、Logo 全部为本地 SVG。

## 三、目录结构

```
高级网页三级项目/
├── frontend/                     # 前台（PC 端）
│   ├── index.html                # 首页（一级）
│   ├── list.html                 # 寄件服务列表（二级）
│   ├── detail.html               # 服务详情（三级，URL 传参）
│   ├── track.html                # 物流查询
│   ├── send.html                 # 在线寄件（AI 助手入口）
│   ├── search.html               # 搜索结果
│   ├── login.html  register.html # 登录 / 注册
│   ├── profile.html              # 我的（含管理端入口）
│   ├── orders.html               # 我的订单
│   ├── about.html                # 关于与帮助（网点查询）
│   ├── admin/                    # 后台管理（6 页，单独计算）
│   ├── css/sunning.css           # 全站唯一外部样式（姓名全拼命名）
│   ├── js/                       # 公共脚本 + 各页面脚本（admin/ 放后台脚本）
│   ├── images/                   # 本地 SVG 素材 + 图标 sprite（sunning-icons.svg）
│   └── data/sun_cities.json      # 省市级联数据
├── backend/                      # 后端（Express，端口 9016）
│   ├── app.js                    # 入口：静态托管 + 路由挂载 + 404/错误处理
│   ├── config/sun_db.js          # SQLite 连接与查询封装
│   ├── db/sun_schema.sql         # 建表脚本
│   ├── db/sun_seed.sql           # 测试数据
│   ├── models/                   # 数据访问层（6 张表）
│   ├── controllers/              # 控制器（含 AI 助手与统计）
│   ├── routes/                   # 路由（统一 /api/ 前缀）
│   ├── middleware/               # 鉴权（401/403）、异常包装
│   ├── utils/                    # 响应、令牌、密码、验证码、推荐算法、分页、校验
│   ├── scripts/sun_init_db.js    # npm run db:init
│   └── .env.example              # 环境变量示例（.env 不入库）
├── docs/                         # 文档（提示词/接口/数据库/截图/原型）
├── agents.md                     # 项目规则（命名、目录、代码风格、安全）
└── README.md
```

## 四、本地运行

环境要求：Node.js ≥ 22.5（使用内置 `node:sqlite`，本项目在 v23.9.0 验证通过；低于该版本需改用 better-sqlite3）。

```bash
# 1. 进入后端并安装依赖
cd backend
npm install          # 若国内网络慢可用 cnpm i

# 2. 配置环境变量（LLM Key 只放后端）
cp .env.example .env
# 编辑 .env：SILICONFLOW_API_KEY=你的 Key

# 3. 初始化数据库（建表 + 测试数据，可重复执行）
npm run db:init

# 4. 启动服务（同时托管 frontend/ 静态页面）
npm start
```

访问地址：

- 前台首页：<http://localhost:9016/index.html>
- 管理端（后台首页）：<http://localhost:9016/admin/index.html>

演示账号（密码均为 `123456`）：

| 角色 | 用户名 | 说明 |
| --- | --- | --- |
| 管理员 | `admin` | 可进入管理端，全部权限 |
| 普通用户 | `sunning` | 可寄件、查订单，访问后台被拦截（403） |

> 未配置 `SILICONFLOW_API_KEY` 或接口超时（9s）时，AI 助手自动降级为本地规则解析，功能仍可完整演示。

## 五、页面清单

| # | 文件 | 页面 | 层级 | 主要能力 |
| --- | --- | --- | --- | --- |
| 1 | `index.html` | 首页 | 一级 | 轮播、快捷入口、公告跑马灯、热门服务、AI 入口 |
| 2 | `list.html` | 寄件服务列表 | 二级 | 分类 tab、排序、分页、骨架屏 |
| 3 | `detail.html` | 服务详情 | 三级 | `?id=` 取参、运费表、FAQ 手风琴、相关推荐 |
| 4 | `track.html` | 物流查询 | — | canvas 扫描动效、轨迹时间轴、查询历史 |
| 5 | `send.html` | 在线寄件 | — | 省市级联、实时试算、AI 对话面板、下单 |
| 6 | `search.html` | 搜索结果 | — | 关键词高亮、搜索历史、空状态 |
| 7 | `login.html` | 登录 | — | 图形验证码、token 保持、回跳 |
| 8 | `register.html` | 注册 | — | 正则校验、密码强度 |
| 9 | `profile.html` | 我的 | — | 用户信息、订单统计、**管理端入口** |
| 10 | `orders.html` | 我的订单 | — | 状态 tab、分页、详情抽屉 |
| 11 | `about.html` | 关于与帮助 | — | 网点按城市筛选、FAQ |

后台（单独计算）：`admin/login.html` 管理员登录、`admin/index.html` 仪表盘、`admin/orders.html` 订单管理、`admin/carriers.html` 物流商管理、`admin/users.html` 用户管理、`admin/stations.html` 网点管理。

**管理端入口位置**：`profile.html`（我的）→「管理端」卡片，卡片直接展示后台首页地址 `http://localhost:9016/admin/index.html`；未登录或非管理员点击会跳转 `admin/login.html`，管理员点击直接进入。

## 六、接口概览

统一响应：`{ "code": 0, "message": "ok", "data": ... }`（`code=0` 成功，401 未登录，403 无权限，404 不存在）。

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/sun_health` | 服务自检 |
| GET | `/api/sun_carriers/list?page=&size=&category=&sort=&kw=` | 物流商分页列表 |
| GET | `/api/sun_carriers/detail?id=` | 物流商详情 + 相关推荐 |
| GET | `/api/sun_carriers/search?kw=&page=` | 物流商搜索 |
| GET | `/api/sun_search?kw=` | 全站搜索（物流商/网点/公告） |
| GET | `/api/sun_stations/list?city=&page=&size=&kw=` | 网点列表 |
| GET | `/api/sun_notice/list` | 首页公告 |
| GET | `/api/sun_track/query?no=` | 轨迹查询 |
| POST | `/api/sun_quote/calc` | 运费试算 + 加权推荐 |
| POST | `/api/sun_ai/advise` | AI 助手（LLM 抽参 + 算法推荐） |
| GET | `/api/sun_captcha` | 图形验证码（SVG） |
| POST | `/api/sun_auth/register` | 注册 |
| POST | `/api/sun_auth/login` | 登录（需验证码），返回 token |
| GET | `/api/sun_auth/me` | 当前用户（需 token） |
| GET | `/api/sun_orders/my?page=&size=&status=` | 我的订单（需 token） |
| GET | `/api/sun_orders/detail?id=\|no=` | 订单详情 + 轨迹（需 token，校验归属） |
| POST | `/api/sun_orders` | 下单（需 token，服务端算价） |
| GET | `/api/sun_admin/stat/overview` | 仪表盘统计（管理员） |
| GET/POST/PUT/DELETE | `/api/sun_admin/orders[/:id]` | 订单管理（管理员） |
| GET/POST/PUT/DELETE | `/api/sun_admin/carriers[/:id]` | 物流商管理（管理员） |
| GET/POST/PUT/DELETE | `/api/sun_admin/users[/:id]` | 用户管理（管理员） |
| GET/POST/PUT/DELETE | `/api/sun_admin/stations[/:id]` | 网点管理（管理员） |

完整请求参数与响应示例见 `docs/interface.md`。

## 七、核心算法与 AI

**多因子加权「时效-成本-口碑」推荐**（`backend/utils/sun_recommend.js`）：

1. 硬约束过滤：次日达要求 → `delivery_days ≤ 1`；易碎 → 支持保价；目的地 → 覆盖城市；无匹配时降级为「相近推荐」。
2. 归一化：`costScore = 1-(price-min)/(max-min)`、`speedScore = 1/days`、`repScore = reputation/5`。
3. 意图动态权重：价格敏感 `0.7/0.1/0.2`、时效敏感 `0.2/0.6/0.2`、综合（易碎/安全）`0.3/0.3/0.4`。
4. 加权求和排序取 Top3，返回分项得分，前端以进度条展示「为什么推荐它」。

**AI 助手链路**：前端 `POST /api/sun_ai/advise` → 后端代理硅基流动 → 仅让模型输出 JSON 参数（`dest/weight/urgent/fragile/keyword`）→ 价格与推荐由本地算法计算（避免幻觉报价）→ 返回话术 + Top3 + 来源标识（`llm` / `local`）。

## 八、规范与文档

- 命名：类名/ID/变量/函数/表名/接口统一 `sun_` 前缀；全站唯一 CSS 为 `frontend/css/sunning.css`（姓名全拼）。
- 每个 HTML / CSS / JS 文件头部均含姓名、学号、时间注释。
- 项目规则：`agents.md`；接口文档：`docs/interface.md`；数据库文档：`docs/database.md`；提示词记录：`docs/prompt.md`。
- 运行截图：`docs/screenshots/`（17 张 PC 端实拍截图，`pc-01-index-*` 至 `pc-16-admin-stations.png`）；原型与模仿说明：`docs/reference/`。

## 九、PC 端设计说明

- **模仿对象**：菜鸟集团官网 `https://www.cainiao.com`，采用其蓝色企业风格（主色 `#1677FF`）+ 橙色强调（`#FF6A00`），1200px 居中容器。
- **统一导航/页脚**：`sun_common.js` 自动向所有前台页面注入 PC 顶部导航（Logo + 5 栏目 + 搜索 + 登录态）与深色多列页脚；后台采用深色固定侧栏 + 内容区布局。
- **布局**：Flex/Grid 栅格，首页服务矩阵三栏、网络数据四栏、列表与订单双列卡片、寄件页左右两栏（右侧运费试算 sticky）。
- **截图对照**：`docs/reference/imitate.md` 列出了菜鸟官网模块与本站实现的对应关系；`docs/screenshots/pc-01-index-top.png` 为首屏效果。
- 安全：`.env`、`*.docx`、`*.db`、`node_modules/` 均已加入 `.gitignore`，不入库。
