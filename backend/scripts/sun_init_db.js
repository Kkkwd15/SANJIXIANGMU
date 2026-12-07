/**
 * 姓名：孙宁 | 学号：24001011016 | 时间：2026-12-03 | 大模型：Auto
 *
 * 初始化数据库：执行 db/sun_schema.sql + db/sun_seed.sql
 * 用法：npm run db:init
 */

const path = require('path');
const fs = require('fs');
const { sun_db } = require('../config/sun_db');

const schema = fs.readFileSync(path.join(__dirname, '..', 'db', 'sun_schema.sql'), 'utf8');
const seed = fs.readFileSync(path.join(__dirname, '..', 'db', 'sun_seed.sql'), 'utf8');

sun_db.exec(schema);
sun_db.exec(seed);

const tables = ['sun_user', 'sun_carrier', 'sun_order', 'sun_station', 'sun_track', 'sun_notice'];
console.log('[sun] 数据库初始化完成：');
tables.forEach((t) => {
  const row = sun_db.prepare(`SELECT COUNT(*) AS c FROM ${t}`).get();
  console.log(`  - ${t}: ${row.c} 条`);
});
console.log('[sun] 测试账号：admin / 123456（管理员），sunning / 123456（普通用户）');
