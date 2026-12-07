# 数据库文档

> 姓名：孙宁 ｜ 学号：24001011016
> 数据库：SQLite 3（Node 内置 `node:sqlite`，后端路径 A 真实数据库）
> 数据库文件：`backend/db/sun_vibe.db`（可由脚本重建，已 gitignore）
> 建表脚本：`backend/db/sun_schema.sql` ｜ 测试数据：`backend/db/sun_seed.sql`

---

## 一、表清单与关系

| 序号 | 表名 | 说明 | 记录数（种子） |
| --- | --- | --- | --- |
| 1 | `sun_user` | 用户（普通用户 / 管理员） | 8 |
| 2 | `sun_carrier` | 物流商（服务产品，推荐算法数据源） | 10 |
| 3 | `sun_order` | 寄件订单 | 30 |
| 4 | `sun_station` | 服务网点 | 12 |
| 5 | `sun_track` | 物流轨迹节点 | 56 |
| 6 | `sun_notice` | 首页公告 | 6 |

关系：

```
sun_user 1 ──── n sun_order n ──── 1 sun_carrier
sun_order.order_no 1 ──── n sun_track.order_no
sun_station 独立表（按 city 关联前台网点筛选）
sun_notice  独立表（首页跑马灯）
```

---

## 二、建表 SQL（按执行顺序）

> 以下与 `backend/db/sun_schema.sql` 完全一致，仅凭本节即可重建全部表结构。

```sql
PRAGMA foreign_keys = ON;

DROP TABLE IF EXISTS sun_track;
DROP TABLE IF EXISTS sun_order;
DROP TABLE IF EXISTS sun_station;
DROP TABLE IF EXISTS sun_carrier;
DROP TABLE IF EXISTS sun_notice;
DROP TABLE IF EXISTS sun_user;

-- 1. 用户表
CREATE TABLE sun_user (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  username      TEXT    NOT NULL UNIQUE,              -- 登录名
  password_hash TEXT    NOT NULL,                     -- pbkdf2 哈希
  salt          TEXT    NOT NULL,                     -- 盐
  phone         TEXT    NOT NULL UNIQUE,              -- 手机号
  email         TEXT,
  avatar        TEXT    NOT NULL DEFAULT 'images/sun_avatar.svg',
  role          TEXT    NOT NULL DEFAULT 'user',      -- user / admin
  status        INTEGER NOT NULL DEFAULT 1,           -- 1 正常 0 禁用
  created_at    TEXT    NOT NULL
);

-- 2. 物流商（服务产品）表
CREATE TABLE sun_carrier (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  name            TEXT    NOT NULL,
  code            TEXT    NOT NULL UNIQUE,
  logo            TEXT    NOT NULL DEFAULT 'box',     -- 图标 sprite id
  category        TEXT    NOT NULL,                   -- 经济 / 特快 / 大件
  base_price      REAL    NOT NULL,                   -- 首重价（1kg 内）
  price_per_kg    REAL    NOT NULL,                   -- 续重单价
  delivery_days   INTEGER NOT NULL,                   -- 承诺时效（天）
  reputation      REAL    NOT NULL,                   -- 口碑 0~5
  fragile_support INTEGER NOT NULL DEFAULT 0,         -- 1 支持易碎品保价
  support_cities  TEXT    NOT NULL DEFAULT '全国',     -- 覆盖城市，逗号分隔
  tags            TEXT    NOT NULL DEFAULT '',
  intro           TEXT    NOT NULL DEFAULT '',
  status          INTEGER NOT NULL DEFAULT 1,
  sort            INTEGER NOT NULL DEFAULT 99,
  created_at      TEXT    NOT NULL
);

-- 3. 寄件订单表
CREATE TABLE sun_order (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  order_no         TEXT    NOT NULL UNIQUE,
  user_id          INTEGER NOT NULL,
  carrier_id       INTEGER NOT NULL,
  sender_name      TEXT    NOT NULL,
  sender_phone     TEXT    NOT NULL,
  sender_city      TEXT    NOT NULL,
  sender_address   TEXT    NOT NULL,
  receiver_name    TEXT    NOT NULL,
  receiver_phone   TEXT    NOT NULL,
  receiver_city    TEXT    NOT NULL,
  receiver_address TEXT    NOT NULL,
  weight           REAL    NOT NULL DEFAULT 1,
  goods_type       TEXT    NOT NULL DEFAULT '日用品',
  fragile          INTEGER NOT NULL DEFAULT 0,
  insure           INTEGER NOT NULL DEFAULT 0,
  price            REAL    NOT NULL DEFAULT 0,
  status           TEXT    NOT NULL DEFAULT '待揽收',   -- 待揽收 / 运输中 / 已签收 / 已取消
  remark           TEXT    NOT NULL DEFAULT '',
  created_at       TEXT    NOT NULL,
  updated_at       TEXT    NOT NULL,
  FOREIGN KEY (user_id)    REFERENCES sun_user (id),
  FOREIGN KEY (carrier_id) REFERENCES sun_carrier (id)
);

-- 4. 服务网点表
CREATE TABLE sun_station (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  name          TEXT    NOT NULL,
  city          TEXT    NOT NULL,
  district      TEXT    NOT NULL,
  address       TEXT    NOT NULL,
  phone         TEXT    NOT NULL,
  business_hours TEXT   NOT NULL DEFAULT '08:00-20:00',
  lng           REAL    NOT NULL DEFAULT 0,
  lat           REAL    NOT NULL DEFAULT 0,
  status        INTEGER NOT NULL DEFAULT 1
);

-- 5. 物流轨迹表（一单多节点）
CREATE TABLE sun_track (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  order_no    TEXT    NOT NULL,
  node_desc   TEXT    NOT NULL,
  node_city   TEXT    NOT NULL,
  node_time   TEXT    NOT NULL,
  node_status TEXT    NOT NULL DEFAULT 'done'          -- done / current
);

-- 6. 首页公告表
CREATE TABLE sun_notice (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  title      TEXT NOT NULL,
  content    TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX idx_sun_order_user    ON sun_order (user_id);
CREATE INDEX idx_sun_order_status  ON sun_order (status);
CREATE INDEX idx_sun_order_created ON sun_order (created_at);
CREATE INDEX idx_sun_track_no      ON sun_track (order_no);
CREATE INDEX idx_sun_carrier_cat   ON sun_carrier (category);
```

---

## 三、字段设计说明

| 表 | 关键字段 | 设计理由 |
| --- | --- | --- |
| `sun_user` | `password_hash` + `salt` | 不存明文；pbkdf2-sha256 / 100000 次迭代，登录时用同一 salt 重算比对 |
| `sun_user` | `role` / `status` | 后台鉴权依赖 `role='admin'`；禁用账号登录直接拒绝 |
| `sun_carrier` | `base_price` / `price_per_kg` | 运费 = 首重价 + max(0, 重量-1) × 续重单价 |
| `sun_carrier` | `delivery_days` / `reputation` / `fragile_support` | 推荐算法的三个因子与两个硬约束 |
| `sun_carrier` | `support_cities` | 逗号分隔城市串（含"全国"），服务端转数组返回前端 |
| `sun_order` | `order_no` UNIQUE | 对外单号 `CN + yyyyMMdd + 4 位随机`，轨迹表按它关联 |
| `sun_order` | `status` | 四种状态驱动订单页选项卡、仪表盘状态分布图 |
| `sun_track` | `node_status` | `current` 用于时间轴高亮当前节点 |
| `sun_notice` | `title` + `content` | 首页跑马灯拼接显示 |

---

## 四、测试数据说明

### 4.1 账号（密码统一 `123456`）

| 用户名 | 手机号 | 角色 | 状态 |
| --- | --- | --- | --- |
| `admin` | 13900000000 | admin | 正常 |
| `sunning` | 13800000001 | user | 正常 |
| `wangwei` | 13800000002 | user | 正常 |
| `lina` | 13800000003 | user | 正常 |
| `zhaolei` | 13800000004 | user | 正常 |
| `chenyu` | 13800000005 | user | 正常 |
| `liuyang` | 13800000006 | user | 禁用（用于验证禁用拦截） |
| `zhangmin` | 13800000007 | user | 正常 |

密码哈希方式（种子数据即按此生成，salt = `sun_<用户名>`）：

```js
crypto.pbkdf2Sync('123456', 'sun_admin', 100000, 32, 'sha256').toString('hex')
// => 961fee2fd9977f431df50cc0b66fd2a123e3d0eef5eecea805bb77e47f39a7bc
```

### 4.2 物流商（10 家）

菜鸟速递（¥8 起 / 1 天 / 4.8）、顺丰速运（¥13 / 1 天 / 4.9）、京东物流（¥12 / 1 天 / 4.8）、中通快递（¥7 / 3 天 / 4.5）、圆通速递（¥7 / 3 天 / 4.4）、韵达快递（¥6 / 3 天 / 4.3）、申通快递（¥7 / 3 天 / 4.4）、极兔速递（¥6 / 3 天 / 4.2）、EMS 特快（¥15 / 2 天 / 4.6）、德邦快递（¥18 / 3 天 / 4.6，大件）。

### 4.3 订单与轨迹

- 30 条订单覆盖 4 种状态（已签收 / 运输中 / 待揽收 / 已取消）与近 7 天（11-29 ~ 12-05）分布，保证仪表盘趋势图非零。
- 单号范围 `CN2026120001` ~ `CN2026120030`，可直接用于「物流查询」演示（如 `CN2026120001` 已签收、`CN2026120002` 运输中）。
- 56 条轨迹节点，每单 3~4 个节点（揽收 → 发出 → 到达 → 签收）。

### 4.4 网点与公告

- 12 个网点覆盖大连 / 北京 / 上海 / 杭州 / 广州 / 深圳 / 成都 / 武汉 / 南京 / 西安。
- 6 条公告用于首页跑马灯。

---

## 五、重建步骤

### 方式一：项目脚本（推荐）

```bash
cd backend
npm run db:init      # 执行 sun_schema.sql + sun_seed.sql，并打印各表记录数
npm start            # 启动服务 http://localhost:9016
```

### 方式二：SQLite 命令行

```bash
cd backend/db
sqlite3 sun_vibe.db < sun_schema.sql
sqlite3 sun_vibe.db < sun_seed.sql
sqlite3 sun_vibe.db "SELECT COUNT(*) FROM sun_order;"   # 30
```

### 导出

```bash
sqlite3 backend/db/sun_vibe.db ".schema" > docs/sun_vibe-schema.sql
sqlite3 backend/db/sun_vibe.db ".dump"   > docs/sun_vibe-dump.sql
```

---

## 六、校验 SQL（答辩自查）

```sql
-- 近 7 天寄件量（仪表盘折线数据源）
SELECT substr(created_at,1,10) AS day, COUNT(*) AS c FROM sun_order GROUP BY day ORDER BY day DESC LIMIT 7;

-- 各物流商订单量（仪表盘条形数据源）
SELECT c.name, COUNT(o.id) AS value FROM sun_carrier c LEFT JOIN sun_order o ON o.carrier_id=c.id GROUP BY c.id ORDER BY value DESC;

-- 状态分布
SELECT status, COUNT(*) FROM sun_order GROUP BY status;

-- 累计运费（排除已取消）
SELECT ROUND(IFNULL(SUM(price),0),2) FROM sun_order WHERE status <> '已取消';

-- 某单轨迹（物流查询）
SELECT * FROM sun_track WHERE order_no = 'CN2026120001' ORDER BY node_time DESC;
```
