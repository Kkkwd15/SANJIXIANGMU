/**
 * 姓名：孙宁 | 学号：24001011016 |
 * 时间：2026-11-30 | 大模型：Auto
 *
 * 数据库连接控制器：使用前端提交的用户名/密码尝试连接 MySQL
 */

const mysql = require('mysql2/promise');
const { sun_success, sun_fail } = require('../utils/sun_response');

// POST /api/sun_db/connect
async function sun_connect(req, res) {
  const { username, password } = req.body || {};

  // 参数校验
  if (!username || password === undefined || password === null) {
    return sun_fail(res, '请输入用户名和密码', 1);
  }

  const sun_host = process.env.DB_HOST || 'localhost';

  try {
    // 使用提交的凭据尝试连接 MySQL
    const sun_conn = await mysql.createConnection({
      host: sun_host,
      user: username,
      password: String(password),
      connectTimeout: 5000,
      // MySQL 8 默认 caching_sha2_password 认证需要允许获取 RSA 公钥
      allowPublicKeyRetrieval: true
    });

    // 查询 MySQL 版本与数据库列表，验证连接可用
    const [sun_ver_rows] = await sun_conn.query('SELECT VERSION() AS version');
    const [sun_db_rows] = await sun_conn.query('SHOW DATABASES');
    await sun_conn.end();

    const sun_data = {
      host: sun_host,
      user: username,
      mysql_version: sun_ver_rows[0].version,
      databases: sun_db_rows.map((row) => row.Database)
    };

    console.log('[sun] 数据库连接成功：', sun_data);
    return sun_success(res, sun_data, '数据库连接成功');
  } catch (sun_err) {
    console.error('[sun] 数据库连接失败：', sun_err.code, sun_err.message);
    return sun_fail(res, `数据库连接失败：${sun_err.code || ''} ${sun_err.message}`, 2);
  }
}

module.exports = { sun_connect };
