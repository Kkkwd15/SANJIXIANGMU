-- 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
-- 菜鸟物流网站（移动端）数据库建表脚本 —— SQLite（路径 A）
-- 执行顺序：先本文件，再 sun_seed.sql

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

-- 2. 物流商（服务产品）表 —— 推荐算法数据源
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
