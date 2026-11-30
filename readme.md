# 素物家居（Suwu Home）

- 学号：24001010931
- 姓名：沈畅
- 项目名称：素物家居
- 项目类别：自选

## 项目简介

素物家居是一个以「原木、素色、留白」为基调的家居生活展示网站，提供家居好物浏览、空间灵感、购物车等页面，视觉风格明亮简约。

## 技术栈

- 前端：原生 HTML / CSS / JavaScript（`frontend/`）
- 后端：Node.js + Express，RESTful + MVC，接口前缀 `/api/`，端口 `9931`（`backend/`）
- 数据库：Supabase（通过 Supabase MCP 维护）

## 目录结构

```
frontend/          前端静态资源（css / js / fonts / images）
backend/           后端服务（路由 / 控制器 / 配置）
AGENTS.md          项目开发规则
shenchang_prompt.md  开发指令记录
Shen_database.md     数据库 SQL 记录
```

## 启动方式

```
cd backend
cnpm i          # 依赖安装（失败时使用 npm i）
node shen_server.js
```

启动后访问：http://localhost:9931/
