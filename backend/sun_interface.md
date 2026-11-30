# sun_interface.md - 接口记录（只追加，不覆盖）

<!-- 文件说明：每次创建或修改接口后，按顺序追加：接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间 -->

---

## 2026-11-30 | 新增

- 接口路径：`/api/sun_health`
- HTTP 方法：GET
- 请求参数：无
- 响应格式（含 JSON 示例）：

```json
{ "code": 0, "msg": "服务正常运行", "data": { "port": 9016 } }
```

- 修改时间：2026-11-30

## 2026-11-30 | 新增

- 接口路径：`/api/sun_db/connect`
- HTTP 方法：POST
- 请求参数（JSON，含示例）：

```json
{ "username": "root", "password": "root" }
```

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| username | string | MySQL 用户名（默认 root） |
| password | string | MySQL 密码（默认 root） |

- 响应格式（含 JSON 示例）：

成功（code=0）：

```json
{
  "code": 0,
  "msg": "数据库连接成功",
  "data": {
    "host": "localhost",
    "user": "root",
    "mysql_version": "26.10.0",
    "databases": ["information_schema", "mysql", "performance_schema", "sun_vibe_db", "sys"]
  }
}
```

失败（code=2，示例：密码错误）：

```json
{ "code": 2, "msg": "数据库连接失败：ER_ACCESS_DENIED_ERROR Access denied for user 'root'@'localhost' (using password: YES)", "data": null }
```

参数缺失（code=1）：

```json
{ "code": 1, "msg": "请输入用户名和密码", "data": null }
```

- 说明：MySQL 8 使用 caching_sha2_password 认证，连接配置中启用了 `allowPublicKeyRetrieval: true`。
- 修改时间：2026-11-30
