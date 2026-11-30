/**
 * 姓名：孙宁 | 学号：24001011016 |
 * 时间：2026-11-30 | 大模型：Auto
 *
 * MySQL 数据库连接池配置
 * 凭据读取 backend/.env（DB_USER / DB_PASSWORD / DB_HOST / DB_NAME）
 */

const mysql = require('mysql2/promise');

const sun_pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'sun_vibe_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// 统一执行 SQL 的辅助函数
async function sun_query(sql, params = []) {
  const [rows] = await sun_pool.execute(sql, params);
  return rows;
}

module.exports = { sun_pool, sun_query };
