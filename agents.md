# agents.md — 项目规则（菜鸟物流网站模仿与制作 · PC 端）

> 姓名：孙宁 ｜ 学号：24001011016 ｜ 时间：2026-12-03 ｜ 大模型：Auto
> 本文件为人与 AI 协作开发的项目规则，所有新增代码必须遵守。

## 1. 命名约定

| 对象 | 规则 | 示例 |
| --- | --- | --- |
| CSS 类名 / id | `sun_` 前缀 + 小写下划线 | `sun_card`、`sun_tabbar` |
| JS 变量 / 函数 | `sun_` 前缀 + 驼峰或下划线延续现有风格 | `sun_fetch`、`sun_current_user` |
| 后端表名 | `sun_` 前缀 + 复数 snake_case | `sun_user`、`sun_carrier`、`sun_order` |
| 接口路径 | `/api/sun_<模块>/<动作>` | `/api/sun_carriers/list` |
| 接口字段 | 小写下划线 | `base_price`、`receiver_city` |
| 文件名 | 全英文小写 + 下划线，禁止中文 | `sun_home.js`、`sunning.css` |
| 页面 HTML | 语义化标签，每页含 `header` / `main` / `footer` 与 viewport | — |

## 2. 目录约定

```
frontend/            前台页面（PC 端，10 页）
frontend/admin/      后台管理页面（6 页，单独计算）
frontend/css/        全站唯一样式 sunning.css
frontend/js/         公共脚本 + 各页面脚本（admin/ 放后台脚本）
frontend/images/     本地 SVG 素材与图标 sprite（禁止 CDN）
frontend/data/       前端静态数据（省市级联等）
backend/config/      数据库连接
backend/db/          建表 SQL 与测试数据
backend/models/      数据访问层
backend/controllers/ 控制器
backend/routes/      路由（统一 /api/ 前缀）
backend/middleware/  鉴权、错误处理
backend/utils/       响应、令牌、密码、验证码、推荐算法
docs/                提示词记录、接口文档、数据库文档、参考截图
```

- 前端不得出现 `node_modules`、构建产物、临时文件。
- 图片、图标、字体全部本地；**禁止 CDN、Vue、React、jQuery、Bootstrap、任何 UI/CSS 框架**。
- 主数据必须由接口驱动，禁止把列表/图表数据写死在 HTML 里。

## 3. 代码风格

- 原生 ES6+：`const/let`、箭头函数、模板字符串、`async/await`。
- 统一使用 `fetch` 封装 `sun_fetch(url, options)`，自动携带 `Authorization: Bearer <token>`，401 统一跳登录。
- 所有接口返回 `{ code, message, data }`，`code === 0` 为成功；分页数据为 `{ total, page, size, list }`。
- CSS 采用「设计令牌 + BEM 简化」：颜色/字号/间距变量集中在 `:root`；不使用 `float`，布局用 Flex/Grid。
- 每个 HTML/CSS/JS 文件头部必须含注释：姓名、学号、时间（大模型名称可选）。
- 禁止内联 `style` 书写结构性样式；禁止使用带文字的截图充当页面图片，文字一律 HTML + CSS。

## 4. 安全约定

- LLM 的 API Key 只允许出现在 `backend/.env`（已被 `.gitignore` 忽略），前端只能调用后端代理接口。
- 用户密码使用 `crypto.pbkdf2` + 随机盐哈希存储，接口不返回 `password_hash`/`salt`。
- 后台管理接口统一走 `sun_auth` + `sun_admin_guard` 中间件，未登录返回 401。
- `.docx` 课程文件与 `.env`、`*.db` 一律不入库。

## 5. 提交约定（Conventional Commits）

`feat: / fix: / docs: / style: / refactor: / chore:` + 中文描述；按功能粒度提交，禁止一次性 push。
