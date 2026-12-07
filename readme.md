# 家居好物

- 学号：24001010931
- 姓名：沈畅
- 项目名称：家居好物
- 项目类别：自选（三级项目）
- 课程：高级网页设计 I

## 项目简介

「家居好物」是一个以原木、素色与留白为视觉基调的家居生活 PC 网站，收录家居好物、空间灵感与选购建议，提供商品浏览、搜索、AI 家居顾问、个人中心与管理端等页面，整体风格明亮简约。

## 技术架构

- **前端**：原生 HTML / CSS / JavaScript，不使用任何前端框架；第三方库全部本地化（ECharts、Swiper、animate.css、RemixIcon 图标字体），不使用 CDN 在线引用。
- **后端**：Node.js + Express，RESTful + MVC 分层（`shen_routes/` 路由、`shen_controllers/` 控制器、`shen_config/` 配置），接口统一以 `/api/` 为前缀，端口固定 `9931`。
- **数据库**：MySQL。
- **前后端同源**：Express 通过 `express.static` 托管 `frontend/` 目录，前端页面与接口共用 `http://localhost:9931`。

## 目录结构

```
frontend/               前端静态资源
  css/                  页面样式、公共样式 shen_common.css、本地库样式
  js/                   页面脚本、公共脚本 shen_common.js、本地库脚本
  fonts/                RemixIcon 本地图标字体
  images/               图片资源
  *.html                页面文件
backend/                后端服务
  shen_server.js        服务入口（端口 9931）
  shen_routes/          路由层
  shen_controllers/     控制器层
  shen_config/          配置层
  .env                  数据库等环境变量（不进版本库）
start_backend.bat       一键启动后端
AGENTS.md               项目开发规则
shenchang_prompt.md     开发指令记录
Shen_database.md        数据库 SQL 记录
```

## 本地运行

```bash
# 方式一：双击项目根目录的 start_backend.bat

# 方式二：命令行启动
cd backend
node shen_server.js
```

启动后访问：<http://localhost:9931/>

## 前端公共约定

- 各页面统一引入 `css/shen_common.css` 与 `js/shen_common.js`，页头、页脚、按钮、卡片、商品卡片等复用公共类。
- 公共脚本挂载在 `window` 上，统一以 `shen_` 为前缀，例如 `shen_apiGet`、`shen_apiPost`、`shen_showToast`、`shen_requireAdmin`。
- 后端统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，`code = 0` 表示成功。
