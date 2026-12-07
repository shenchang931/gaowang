<!--
姓名：沈畅 | 学号：24001010931 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
-->

# Tasks

- [x] Task 1: 搭建数据层（路径 A：MySQL）
  - [x] SubTask 1.1: 创建数据库 `shen_home_goods` 与 4 张表：`shen_category`、`shen_goods`、`shen_user`、`shen_ai_chat`
  - [x] SubTask 1.2: 每张表插入测试数据（分类 8、商品 24、用户 20、AI 会话 20+）
  - [x] SubTask 1.3: 在 `Shen_database.md` 追加完整建表与 INSERT SQL（可独立重建）
  - [x] SubTask 1.4: `backend/.env` 增加 `DB_NAME`，`shen_config/shen_mysql.js` 提供连接池

- [x] Task 2: 后端公共能力与商品接口
  - [x] SubTask 2.1: 统一响应封装与全局错误处理（`{code,msg,data}`）
  - [x] SubTask 2.2: 实现分类、列表、详情、搜索接口
  - [x] SubTask 2.3: 实现相似度算法模块与 `/api/goods/similar?id`
  - [x] SubTask 2.4: 同步追加 `backend/shen_interface.md` 接口记录

- [x] Task 3: 公共前端框架与资源本地化
  - [x] SubTask 3.1: 下载 ECharts、Swiper、animate.css、remixicon 到本地
  - [x] SubTask 3.2: 抽取公共样式 `shen_common.css` 与公共脚本 `shen_common.js`
  - [x] SubTask 3.3: 品牌名统一为「家居好物」，更新 `readme.md`

- [x] Task 4: 首页 `index.html` 改造
  - [x] SubTask 4.1: Swiper 轮播、分类 tab、热门商品卡片（接口驱动）
  - [x] SubTask 4.2: canvas 粒子背景、滚动吸顶导航、返回顶部
  - [x] SubTask 4.3: 导航区追加全部已完成页面超链接（含管理端首页）

- [x] Task 5: 列表页 `list.html` 与搜索页 `search.html`
  - [x] SubTask 5.1: 列表页分类筛选 + 分页 + 卡片网格
  - [x] SubTask 5.2: 搜索页关键词、历史 localStorage、高亮
  - [x] SubTask 5.3: 卡片 hover transition 动效

- [x] Task 6: 详情页 `detail.html`
  - [x] SubTask 6.1: `URLSearchParams` 解析 id 加载详情
  - [x] SubTask 6.2: 收藏与浏览历史（localStorage）
  - [x] SubTask 6.3: 「相关好物」调用相似商品接口渲染 top5

- [x] Task 7: 登录注册与鉴权
  - [x] SubTask 7.1: 注册/登录接口（MD5、token）
  - [x] SubTask 7.2: `login.html`、`register.html` 表单校验与状态保持
  - [x] SubTask 7.3: token 中间件与后台页面守卫

- [x] Task 8: 个人中心 `profile.html`（我的）
  - [x] SubTask 8.1: 用户信息、收藏、浏览历史、退出登录
  - [x] SubTask 8.2: 新增「管理端首页」入口指向 `admin-dashboard.html`
  - [x] SubTask 8.3: 未登录时展示登录引导

- [x] Task 9: AI 家居顾问（LLM）
  - [x] SubTask 9.1: 后端调用硅基流动并强制 JSON 输出
  - [x] SubTask 9.2: goodsId 校验与相似度兜底、写入 `shen_ai_chat`
  - [x] SubTask 9.3: `ai-advisor.html` 表单、loading、降级与跳转

- [x] Task 10: 后台管理页面
  - [x] SubTask 10.1: `admin-login.html`
  - [x] SubTask 10.2: 商品/分类/用户管理页（列表 + 搜索 + 分页 + CRUD）
  - [x] SubTask 10.3: 管理接口 token 鉴权

- [x] Task 11: 仪表盘
  - [x] SubTask 11.1: `/api/admin/stat/dashboard` 真实统计
  - [x] SubTask 11.2: `admin-dashboard.html` 本地 ECharts 饼图 + 折线图

- [x] Task 12: 文档、记录与发布
  - [x] SubTask 12.1: `shenchang_prompt.md` 不少于 10 条
  - [x] SubTask 12.2: 接口文档与数据库文档与代码一致
  - [x] SubTask 12.3: README 与 `.gitignore` 完善
  - [x] SubTask 12.4: 分阶段 git 提交（3 次，feat/docs 前缀）

# Task Dependencies
- Task 2 依赖 Task 1（数据库与连接池）
- Task 3 依赖 Task 1、Task 2 的接口路径约定
- Task 4、5、6 依赖 Task 3
- Task 7 依赖 Task 1（用户表）
- Task 8 依赖 Task 7（登录态）
- Task 9 依赖 Task 2（相似度兜底）与 Task 7
- Task 10 依赖 Task 7（鉴权中间件）
- Task 11 依赖 Task 10 与 `shen_ai_chat` 数据
- Task 12 依赖 Task 1–11 完成
