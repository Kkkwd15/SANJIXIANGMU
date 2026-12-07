/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * SQLite 连接与查询封装（后端路径 A，Node 内置 node:sqlite，零安装）
 * - 数据库文件：backend/db/sun_vibe.db（已 gitignore，可由 npm run db:init 重建）
 * - 对外暴露：sun_db / sun_query / sun_get / sun_run / sun_transaction
 */

const path = require('path');
const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');

const sun_db_dir = path.join(__dirname, '..', 'db');
const sun_db_file = process.env.SUN_DB_FILE || path.join(sun_db_dir, 'sun_vibe.db');

if (!fs.existsSync(sun_db_dir)) fs.mkdirSync(sun_db_dir, { recursive: true });

const sun_db = new DatabaseSync(sun_db_file);
sun_db.exec('PRAGMA foreign_keys = ON');
sun_db.exec('PRAGMA journal_mode = WAL');

/** 查询多行 */
function sun_query(sql, params = []) {
  return sun_db.prepare(sql).all(...params);
}

/** 查询单行（无结果返回 undefined） */
function sun_get(sql, params = []) {
  return sun_db.prepare(sql).get(...params);
}

/** 执行写操作，返回 { changes, lastInsertRowid } */
function sun_run(sql, params = []) {
  return sun_db.prepare(sql).run(...params);
}

/** 事务执行 */
function sun_transaction(fn) {
  sun_db.exec('BEGIN');
  try {
    const result = fn();
    sun_db.exec('COMMIT');
    return result;
  } catch (err) {
    sun_db.exec('ROLLBACK');
    throw err;
  }
}

module.exports = { sun_db, sun_db_file, sun_query, sun_get, sun_run, sun_transaction };
