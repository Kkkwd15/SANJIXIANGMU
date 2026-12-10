# 接口文档

> 姓名：孙宁 ｜ 学号：24001011016
> 基地址：`http://localhost:9016/api` ｜ 统一响应：`{ code, message, data }`
> `code`：0 成功，1 业务失败/参数错误，401 未登录，403 无权限，404 不存在，500 服务异常
> 鉴权：请求头 `Authorization: Bearer <token>`（登录接口返回，24 小时有效）

---

## 1. 服务自检

`GET /sun_health`

响应：
```json
{ "code": 0, "message": "ok", "data": { "service": "菜鸟物流网站后端", "port": 9016, "time": "2026-12-05T10:20:56.542Z" } }
```

---

## 2. 物流商列表

`GET /sun_carriers/list?page=1&size=10&category=经济&sort=price_asc&kw=`

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| page / size | number | 否 | 默认 1 / 10，size 上限 50 |
| category | string | 否 | 全部 / 经济 / 特快 / 大件 |
| sort | string | 否 | default / price_asc / price_desc / speed / rep |
| kw | string | 否 | 匹配名称、标签、介绍 |

响应（`list` 项已把 `support_cities`、`tags` 转为数组）：
```json
{
  "code": 0, "message": "ok",
  "data": {
    "total": 10, "page": 1, "size": 2,
    "list": [
      { "id": 1, "name": "菜鸟速递", "code": "cainiao", "logo": "truck", "category": "经济",
        "base_price": 8, "price_per_kg": 2, "delivery_days": 1, "reputation": 4.8,
        "fragile_support": 1, "support_cities": ["大连", "北京", "杭州"], "tags": ["次日达", "全程可视"],
        "intro": "菜鸟自营网络…", "status": 1, "sort": 1, "created_at": "2026-11-01 09:00:00" }
    ]
  }
}
```

---

## 3. 物流商详情

`GET /sun_carriers/detail?id=2`

响应：
```json
{
  "code": 0, "message": "ok",
  "data": {
    "carrier": { "id": 2, "name": "顺丰速运", "category": "特快", "base_price": 13, "price_per_kg": 5, "delivery_days": 1, "reputation": 4.9, "fragile_support": 1, "support_cities": ["全国"], "tags": ["空运", "高时效", "保价"], "intro": "航空干线 + 自营网点…" },
    "related": [ { "id": 1, "name": "菜鸟速递", "base_price": 8, "delivery_days": 1, "reputation": 4.8 } ]
  }
}
```
失败：`{ "code": 404, "message": "物流商不存在", "data": null }`

---

## 4. 物流商搜索

`GET /sun_carriers/search?kw=顺丰&page=1&size=10`

响应结构同「列表」；`kw` 为空时返回空分页（`total=0`）。

---

## 5. 全站搜索

`GET /sun_search?kw=顺丰`

```json
{
  "code": 0, "message": "ok",
  "data": {
    "kw": "顺丰",
    "carriers": [ { "id": 2, "name": "顺丰速运" } ],
    "stations": [ { "id": 3, "name": "菜鸟驿站·北京中关村店", "city": "北京", "address": "中关村大街 27 号 1 层" } ],
    "notices": [],
    "total": 2
  }
}
```
`kw` 为空返回 `{ "code": 1, "message": "请输入搜索关键词" }`。

---

## 6. 服务网点列表

`GET /sun_stations/list?city=大连&page=1&size=20&kw=`

```json
{
  "code": 0, "message": "ok",
  "data": {
    "total": 2, "page": 1, "size": 20,
    "list": [ { "id": 1, "name": "菜鸟驿站·大连软件园店", "city": "大连", "district": "甘井子区", "address": "软件园路 8 号 3 号楼 1 层", "phone": "0411-88001101", "business_hours": "08:00-21:00", "lng": 121.5312, "lat": 38.8871, "status": 1 } ]
  }
}
```

---

## 7. 首页公告

`GET /sun_notice/list`

```json
{ "code": 0, "message": "ok", "data": { "list": [ { "id": 6, "title": "网点服务时间调整", "content": "部分高校网点寒假期间调整为 10:00-18:00。", "created_at": "2026-12-02 08:15:00" } ] } }
```

---

## 8. 物流轨迹查询

`GET /sun_track/query?no=CN2026120001`

```json
{
  "code": 0, "message": "ok",
  "data": {
    "order": { "order_no": "CN2026120001", "status": "已签收", "carrier_name": "菜鸟速递", "receiver_city": "杭州", "receiver_name": "王伟", "weight": 0.5, "created_at": "2026-11-29 09:00:00" },
    "nodes": [
      { "id": 4, "order_no": "CN2026120001", "node_desc": "快件已签收，签收人：王伟（本人）", "node_city": "杭州", "node_time": "2026-11-30 15:00:00", "node_status": "current" },
      { "id": 3, "order_no": "CN2026120001", "node_desc": "到达【杭州转运中心】，准备派送", "node_city": "杭州", "node_time": "2026-11-30 03:00:00", "node_status": "done" }
    ],
    "tip": ""
  }
}
```
未查询到：`{ "code": 404, "message": "未查询到该单号，请核对后重试", "data": null }`

---

## 9. 运费试算 + 加权推荐（核心算法）

`POST /sun_quote/calc`

请求：
```json
{ "weight": 3, "dest": "杭州", "urgent": true, "fragile": false, "keyword": "cheap" }
```
| 参数 | 类型 | 说明 |
| --- | --- | --- |
| weight | number | 必填，0 < weight ≤ 100（kg） |
| dest | string | 目的城市，用于覆盖城市过滤 |
| urgent | boolean | 是否要求次日达（过滤 days > 1） |
| fragile | boolean | 是否易碎（过滤不支持保价的） |
| keyword | string | cheap / fast / safe，或直接传中文"便宜/急" |

响应：
```json
{
  "code": 0, "message": "ok",
  "data": {
    "need": { "weight": 3, "dest": "杭州", "urgent": true, "fragile": false, "keyword": "cheap" },
    "weights": { "key": "cheap", "label": "价格优先", "w_cost": 0.7, "w_speed": 0.1, "w_rep": 0.2 },
    "relaxed": false,
    "message": "已为你按综合得分排序",
    "list": [
      { "id": 1, "name": "菜鸟速递", "price": 12, "delivery_days": 1, "reputation": 4.8,
        "scores": { "cost": 1, "speed": 1, "rep": 0.96 }, "score": 0.992,
        "reason": "预估 12 元，次日达，口碑 4.8，价格优先权重下得分 0.992" }
    ]
  }
}
```

---

## 10. AI 智能寄件决策助手

`POST /sun_ai/advise`

请求：
```json
{ "text": "我有3公斤的衣服寄到杭州，明天下午必须到，哪家便宜？", "weight": 1 }
```

响应：
```json
{
  "code": 0, "message": "ok",
  "data": {
    "reply": "为你推荐「菜鸟速递」：预估 12 元，次日可达，口碑 4.8 分。备选：京东物流 20 元 / 1 天；顺丰速运 23 元 / 1 天。当前按「价格优先」计算（成本 0.7 / 时效 0.1 / 口碑 0.2）。",
    "parsed": { "dest": "杭州", "weight": 3, "urgent": true, "fragile": false, "keyword": "cheap" },
    "weights": { "key": "cheap", "label": "价格优先", "w_cost": 0.7, "w_speed": 0.1, "w_rep": 0.2 },
    "relaxed": false,
    "top3": [ { "id": 1, "name": "菜鸟速递", "price": 12, "score": 0.992, "scores": { "cost": 1, "speed": 1, "rep": 0.96 } } ],
    "source": "llm",
    "model": "deepseek-ai/DeepSeek-V4-Flash",
    "elapsed_ms": 1432,
    "llm_error": ""
  }
}
```
- `source = local` 表示 LLM 不可用已降级为本地规则解析（此时 `llm_error` 给出原因）。
- 请求体超过 200 字返回 `{ "code": 1, "message": "描述过长，请精简到 200 字以内" }`。

---

## 11. 图形验证码

`GET /sun_captcha`

```json
{ "code": 0, "message": "ok", "data": { "id": "b953b5b7-5d65-4882-8ed9-eab850be6651", "svg": "<svg xmlns=…>…</svg>" } }
```
5 分钟有效，校验一次即失效。

---

## 12. 注册

`POST /sun_auth/register`

```json
{ "username": "newuser99", "phone": "13800009999", "password": "abc123", "email": "a@b.com" }
```
校验：用户名 `/^[a-zA-Z][a-zA-Z0-9_]{3,15}$/`、密码 6-20 位、手机号 11 位、邮箱可选；用户名与手机号唯一。

成功：`{ "code": 0, "message": "注册成功，请登录", "data": { "id": 9 } }`

---

## 13. 登录

`POST /sun_auth/login`

```json
{ "username": "admin", "password": "123456", "captcha_id": "b953b5b7…", "captcha_code": "A7K2" }
```

成功：
```json
{
  "code": 0, "message": "登录成功",
  "data": {
    "token": "eyJpZCI6MSwidXNlcm5hbWUiOiJhZG1pbiIsInJvbGUiOiJhZG1pbiIsImV4cCI6MTc2…",
    "user": { "id": 1, "username": "admin", "phone": "13900000000", "email": "admin@cainiao.com", "avatar": "images/sun_avatar.svg", "role": "admin" }
  }
}
```
失败示例：`{ "code": 1, "message": "图形验证码错误或已过期", "data": null }`、`{ "code": 1, "message": "该账号已被禁用，请联系客服", "data": null }`

---

## 14. 当前登录用户

`GET /sun_auth/me`（需 token）

```json
{ "code": 0, "message": "ok", "data": { "user": { "id": 2, "username": "sunning", "phone": "13800000001", "email": "sunning@cainiao.com", "avatar": "images/sun_avatar.svg", "role": "user", "status": 1, "created_at": "2026-11-02 10:12:00" } } }
```
未携带 token：HTTP 401 + `{ "code": 401, "message": "未登录或登录已过期", "data": null }`

---

## 15. 我的订单

`GET /sun_orders/my?page=1&size=10&status=运输中`（需 token）

```json
{
  "code": 0, "message": "ok",
  "data": {
    "total": 5, "page": 1, "size": 10,
    "list": [ { "id": 31, "order_no": "CN202612051206", "user_id": 2, "carrier_id": 2, "carrier_name": "顺丰速运", "sender_city": "大连", "receiver_name": "李娜", "receiver_city": "上海", "weight": 3, "price": 23, "status": "待揽收", "created_at": "2026-12-05 18:21:18" } ],
    "stats": { "全部": 5, "待揽收": 2, "运输中": 1, "已签收": 2, "已取消": 0 }
  }
}
```

---

## 16. 订单详情（含轨迹）

`GET /sun_orders/detail?id=31` 或 `GET /sun_orders/detail?no=CN202612051206`（需 token）

- 非本人订单且非管理员：`{ "code": 403, "message": "无权查看该订单", "data": null }`

```json
{ "code": 0, "message": "ok", "data": { "order": { "order_no": "CN202612051206", "status": "待揽收", "price": 23, "sender_address": "软件园路 8 号", "receiver_address": "张江路 88 号" }, "nodes": [] } }
```

---

## 17. 下单

`POST /sun_orders`（需 token）

```json
{
  "carrier_id": 2,
  "sender_name": "孙宁", "sender_phone": "13800000001", "sender_city": "大连", "sender_address": "软件园路 8 号",
  "receiver_name": "李娜", "receiver_phone": "13800000003", "receiver_city": "上海", "receiver_address": "张江路 88 号",
  "weight": 3, "goods_type": "衣物", "fragile": 0, "insure": 1, "remark": "请工作日派送"
}
```
服务端按物流商价格重新计算运费，并生成唯一单号。

成功：`{ "code": 0, "message": "下单成功，快递员将尽快上门揽收", "data": { "order_no": "CN202612051206", "price": 23, "carrier": "顺丰速运" } }`

---

## 18. 仪表盘统计

`GET /sun_admin/stat/overview`（管理员）

```json
{
  "code": 0, "message": "ok",
  "data": {
    "cards": { "orders": 30, "orders_today": 4, "users": 8, "carriers": 10, "income": 348.5 },
    "trend": { "dates": ["11-29", "11-30", "12-01", "12-02", "12-03", "12-04", "12-05"], "counts": [5, 4, 4, 4, 5, 4, 4] },
    "by_carrier": [ { "name": "菜鸟速递", "value": 3 } ],
    "by_status": [ { "name": "已签收", "value": 8 } ],
    "latest": [ { "id": 28, "order_no": "CN2026120028", "status": "已取消", "sender_city": "武汉", "receiver_city": "大连", "receiver_name": "孙宁", "weight": 8, "price": 18.6, "carrier_name": "极兔速递", "created_at": "2026-12-05 14:09:00" } ]
  }
}
```

---

## 19. 后台订单管理

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/sun_admin/orders?page=1&size=5&kw=&status=` | 列表（kw 匹配单号/收件人/手机号/物流商） |
| POST | `/sun_admin/orders` | 代客下单 |
| PUT | `/sun_admin/orders/:id` | 修改（状态变更会自动补一条轨迹） |
| DELETE | `/sun_admin/orders/:id` | 删除 |

新增请求：
```json
{ "carrier_id": 1, "user_id": 3, "receiver_name": "测试收件", "receiver_phone": "13800001111", "receiver_city": "成都", "receiver_address": "测试路 1 号", "weight": 2, "goods_type": "衣物", "status": "待揽收" }
```
响应：`{ "code": 0, "message": "订单已创建", "data": { "order_no": "CN202612056424", "price": 10 } }`

修改响应：`{ "code": 0, "message": "订单已更新", "data": { "id": 31 } }`

---

## 20. 后台物流商管理

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/sun_admin/carriers?page=&size=&kw=&category=` | 列表/搜索/分页 |
| POST | `/sun_admin/carriers` | 新增 |
| PUT | `/sun_admin/carriers/:id` | 修改 |
| DELETE | `/sun_admin/carriers/:id` | 删除 |

新增/修改请求（编码唯一，2-10 位小写字母）：
```json
{ "name": "测试物流", "code": "testzc", "category": "经济", "base_price": 9, "price_per_kg": 2, "delivery_days": 2, "reputation": 4.5, "fragile_support": 1, "support_cities": "全国", "tags": "测试", "intro": "自测数据", "status": 1, "sort": 88 }
```
响应：`{ "code": 0, "message": "物流商已新增", "data": { "id": 11 } }`

---

## 21. 后台用户管理

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/sun_admin/users?page=&size=&kw=` | 列表/搜索/分页 |
| POST | `/sun_admin/users` | 新增（初始密码默认 123456） |
| PUT | `/sun_admin/users/:id` | 修改（手机号/邮箱/角色/状态） |
| DELETE | `/sun_admin/users/:id` | 删除 |

限制：不能禁用/删除当前登录的管理员账号（返回 `{ "code": 1, "message": "不能禁用当前登录的管理员账号" }`）。

---

## 22. 后台网点管理

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/sun_admin/stations?page=&size=&kw=&city=` | 列表/搜索/分页 |
| POST | `/sun_admin/stations` | 新增 |
| PUT | `/sun_admin/stations/:id` | 修改 |
| DELETE | `/sun_admin/stations/:id` | 删除 |

请求：
```json
{ "name": "测试驿站", "city": "大连", "district": "甘井子区", "address": "测试路 9 号", "phone": "0411-88889999", "business_hours": "08:00-20:00", "lng": 121.5, "lat": 38.9, "status": 1 }
```

---

## 鉴权与错误约定

| 场景 | HTTP | 响应体 |
| --- | --- | --- |
| 未携带/过期 token 访问受保护接口 | 401 | `{ "code": 401, "message": "未登录或登录已过期", "data": null }` |
| 普通用户访问 `/sun_admin/*` | 403 | `{ "code": 403, "message": "无管理员权限", "data": null }` |
| 资源不存在 | 404 | `{ "code": 404, "message": "订单不存在", "data": null }` |
| 参数校验失败 | 200 | `{ "code": 1, "message": "重量需在 1-100kg 之间", "data": null }` |
| 服务异常 | 500 | `{ "code": 500, "message": "服务器内部错误", "data": null }` |

前端统一在 `frontend/js/sun_common.js` 的 `SUN.fetch` 中拦截 401：清除本地 token 并跳转 `login.html?redirect=<当前地址>`。
