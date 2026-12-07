<!--
姓名：沈畅 | 学号：24001010931 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
-->

# Tasks

- [ ] Task 1: 搭建数据层（路径 A：MySQL）
  - [ ] SubTask 1.1: 创建数据库 `shen_home_goods` 与 4 张表：`shen_category`、`shen_goods`、`shen_user`、`shen_ai_chat`（字段覆盖算法需要的 category_id、price、tags、material、stock、cover、create_at；user 含 username、password(md5)、email、create_at）
  - [ ] SubTask 1.2: 每张表插入不少于 20 条有业务意义的测试数据（分类 8 条、商品 24 条、用户 20 条、AI 会话 20 条）
  - [ ] SubTask 1.3: 在 `Shen_database.md` 追加完整建表与 INSERT SQL（可独立重建）
  - [ ] SubTask 1.4: `backend/.env` 增加 `DB_NAME`，确认 `backend/shen_config` 提供 MySQL 连接池并被各控制器复用

- [ ] Task 2: 后端公共能力与商品接口
  - [ ] SubTask 2.1: 统一响应封装与全局错误处理（`{code,msg,data}`）
  - [ ] SubTask 2.2: 实现 `GET /api/category/list`、`GET /api/goods/list?page&size&categoryId`、`GET /api/goods/detail?id`、`GET /api/goods/search?kw&page`
  - [ ] SubTask 2.3: 实现相似度算法模块（分类 0.4 / 标签 Jaccard 0.35 / 价格 0.15 / 材质 0.1，排除自身取 top5）与 `GET /api/goods/similar?id`
  - [ ] SubTask 2.4: 同步追加 `backend/shen_interface.md` 接口记录

- [ ] Task 3: 公共前端框架与资源本地化
  - [ ] SubTask 3.1: 下载 ECharts、Swiper、animate.css、iconfont 到 `frontend/js`、`frontend/css`、`frontend/fonts`（无 CDN 引用）
  - [ ] SubTask 3.2: 抽取公共样式 `frontend/css/shen_common.css` 与公共脚本 `frontend/js/shen_common.js`（页头、页脚、导航、token 读取、请求封装、返回顶部）
  - [ ] SubTask 3.3: 品牌名统一为「家居好物」，更新 `readme.md` 项目概况与技术架构

- [ ] Task 4: 首页 `index.html` 改造
  - [ ] SubTask 4.1: Swiper 轮播（自动播放 + 指示点）、分类 tab 切换、热门商品卡片（接口驱动）
  - [ ] SubTask 4.2: canvas 粒子背景、滚动吸顶导航、返回顶部
  - [ ] SubTask 4.3: 导航区追加全部已完成页面超链接（含 AI 顾问、登录、注册、我的、关于、管理端首页）

- [ ] Task 5: 列表页 `list.html` 与搜索页 `search.html`
  - [ ] SubTask 5.1: 列表页分类筛选 + 分页 + Grid/Flex 卡片，数据来自 `/api/goods/list`
  - [ ] SubTask 5.2: 搜索页关键词输入、结果过滤、搜索历史 localStorage
  - [ ] SubTask 5.3: 卡片 hover transition 动效

- [ ] Task 6: 详情页 `detail.html`
  - [ ] SubTask 6.1: `URLSearchParams` 解析 id 加载 `/api/goods/detail`
  - [ ] SubTask 6.2: 商品完整信息、收藏与浏览历史（localStorage）
  - [ ] SubTask 6.3: 「相关好物」板块调用 `/api/goods/similar?id=xx` 渲染 top5

- [ ] Task 7: 登录注册与鉴权
  - [ ] SubTask 7.1: `POST /api/user/register`（用户名唯一、密码 MD5 + 盐）、`POST /api/user/login`（返回 token）
  - [ ] SubTask 7.2: `login.html`、`register.html` 表单正则校验、错误提示、token 存 localStorage
  - [ ] SubTask 7.3: token 校验中间件，管理接口未登录返回 401；后台页面加载时校验并跳转 `admin-login.html`

- [ ] Task 8: 个人中心 `profile.html`（我的）
  - [ ] SubTask 8.1: 用户信息展示、我的收藏、浏览历史（localStorage）、退出登录
  - [ ] SubTask 8.2: 页面中新增「管理端首页」入口链接指向 `admin-dashboard.html`（用户明确要求）
  - [ ] SubTask 8.3: 未登录时隐藏用户信息并提供登录入口

- [ ] Task 9: AI 家居顾问（LLM）
  - [ ] SubTask 9.1: `POST /api/ai/generate-suggest` 后端组装 system+user prompt，调用硅基流动 `deepseek-ai/DeepSeek-V4-Flash`，Key 读 `SILICONFLOW_API_KEY`，强制 JSON 并做解析容错
  - [ ] SubTask 9.2: 推荐结果校验 goodsId 是否存在，缺失/非法时用相似度算法兜底；写入 `shen_ai_chat`
  - [ ] SubTask 9.3: `ai-advisor.html` 表单、loading 动画（animation）、失败降级展示预设建议、推荐卡片跳转 `detail.html?id=xx`

- [ ] Task 10: 后台管理页面
  - [ ] SubTask 10.1: `admin-login.html` 管理员登录
  - [ ] SubTask 10.2: `admin-goods.html`、`admin-category.html`、`admin-user.html` 列表 + 搜索 + 分页 + 新增/编辑/删除（弹窗表单、表单校验）
  - [ ] SubTask 10.3: 对应管理接口 `POST/PUT/DELETE /api/admin/{entity}/...`，全部要求 token

- [ ] Task 11: 仪表盘
  - [ ] SubTask 11.1: `GET /api/admin/stat/dashboard` 返回商品分类数量、近 7 天 AI 咨询量、用户/商品总数
  - [ ] SubTask 11.2: `admin-dashboard.html` 用本地 ECharts 渲染饼图 + 折线图，数据取自接口

- [ ] Task 12: 文档、记录与发布
  - [ ] SubTask 12.1: `shenchang_prompt.md` 补齐至不少于 10 条（时间/模型/提示词/产出）
  - [ ] SubTask 12.2: `backend/shen_interface.md`、`Shen_database.md` 与最终代码一致
  - [ ] SubTask 12.3: README 补运行步骤与接口概览；`.gitignore` 确认排除 node_modules、.env
  - [ ] SubTask 12.4: 分阶段 git 提交（feat/fix/docs 前缀，≥3 次）

# Task Dependencies
- Task 2 依赖 Task 1（数据库与连接池）
- Task 3 依赖 Task 1、Task 2 的接口路径约定
- Task 4、5、6 依赖 Task 3
- Task 7 依赖 Task 1（用户表）
- Task 8 依赖 Task 7（登录态）
- Task 9 依赖 Task 2（相似度兜底）与 Task 7（会话记录可选）
- Task 10 依赖 Task 7（鉴权中间件）
- Task 11 依赖 Task 10 与 `shen_ai_chat` 数据
- Task 12 依赖 Task 1–11 完成
- Task 4、5、6 之间可并行；Task 10 各实体页面可并行
