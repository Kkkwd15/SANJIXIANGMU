<!--
  姓名：孙宁 | 学号：24001011016 |
  时间：2026-11-30 | 大模型：Auto
-->

# KK民宿服务网站

- **姓名**：孙宁
- **学号**：24001011016
- **项目名称**：KK民宿服务网站
- **项目类别**：生活服务类 —— 民宿短租预订平台

## 项目简介

KK民宿服务网站是一个民宿短租预订平台，提供民宿浏览、房源详情、在线预订、
用户评价等功能。前端采用原生 HTML / CSS / JavaScript 实现，后端采用
Node.js + Express（RESTful + MVC 风格），数据库使用 MySQL。

## 目录结构

```
24001011016-孙宁/
├── frontend/        # 前端（原生 HTML / CSS / JS）
│   ├── css/         # 样式文件
│   ├── js/          # 脚本文件
│   ├── fonts/       # iconfont 图标文件
│   └── images/      # 图片资源
├── backend/         # 后端（Node.js + Express，端口 9016）
│   ├── config/      # 数据库等配置
│   ├── controllers/ # 控制器
│   ├── models/      # 数据模型
│   ├── routes/      # 路由（/api/ 前缀）
│   ├── middleware/  # 中间件
│   └── utils/       # 工具函数
└── readme.md
```

## 启动方式

```bash
# 安装后端依赖
cd backend
cnpm i   # 失败或超时则使用 npm i

# 启动服务（同时托管 frontend/ 目录，端口 9016）
node app.js
```

浏览器访问：<http://localhost:9016>
