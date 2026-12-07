<!--
姓名：沈畅 | 学号：24001010931 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
-->

# 家居好物 PC 端网站 Spec

## Why
当前仓库仅有项目骨架与首页 / 数据库测试页，需要按《高级网页设计I》三级项目指导书完成一套完整的 PC 端「家居好物」网站：不少于 8 个前台页面、真实后端与数据库、3 个实体后台 CRUD、仪表盘图表、LLM 大模型功能与自研业务算法，并补齐全部文档与发布要求。

## What Changes
- 站点定位由「素物家居」调整为课程题目「家居好物」（保留原木素色视觉风格），对外品牌名统一为「家居好物」。
- 新增前台页面：`list.html`（商品列表）、`detail.html`（商品详情）、`login.html`、`register.html`、`profile.html`（我的）、`search.html`（搜索结果）、`about.html`（关于）、`ai-advisor.html`（AI 家居顾问），加上现有 `index.html` 共 9 个前台页面；保留 `database.html` 作为数据库连接测试页。
- 后端采用**路径 A：Node.js + Express + MySQL**（本机 MySQL 8 已验证可用），在现有 `/api` 分层结构上扩展商品、分类、用户、AI、管理、统计接口。
- 新增 4 张数据表：`shen_category`、`shen_goods`、`shen_user`、`shen_ai_chat`，每表写入不少于 20 条有意义测试数据。
- 新增业务算法：多特征加权商品相似度算法（分类 0.4 + 标签 Jaccard 0.35 + 价格 0.15 + 材质 0.1），用于详情页「相关好物」与 AI 推荐兜底。
- 新增 LLM 功能：后端代理硅基流动 `deepseek-ai/DeepSeek-V4-Flash`，API Key 仅存 `backend/.env`，强制 JSON 输出并入库 `shen_ai_chat`。
- 新增后台管理：`admin-login.html`、`admin-dashboard.html`（ECharts 真实数据）、`admin-goods.html`、`admin-category.html`、`admin-user.html`，均需 token 鉴权。
- **按用户要求：在 `profile.html`（我的）页面中增加「管理端首页」入口链接，点击进入 `admin-dashboard.html`。**
- 前端静态库全部本地化：ECharts、Swiper、animate.css、iconfont 下载到 `frontend/js`、`frontend/css`、`frontend/fonts`，不使用 CDN。
- 补齐文档：`shenchang_prompt.md` 不少于 10 条提示词、`backend/shen_interface.md` 全接口、`Shen_database.md` 可重建库的 SQL + 测试数据、README 运行步骤。

## Impact
- Affected specs: 前台展示、账号体系、后台管理、AI 顾问、数据统计、项目文档
- Affected code:
  - `frontend/`：新增 12 个 HTML、对应 `css/` 与 `js/`，公共样式与公共脚本抽取
  - `backend/`：新增 `shen_routes/`、`shen_controllers/`、`shen_config/`、`shen_models/`（或 `shen_utils/` 算法）、`shen_middlewares/`（token 鉴权）
  - `backend/.env`：新增 `DB_NAME`、`SILICONFLOW_API_KEY`、`JWT_SECRET`（不入库）
  - `Shen_database.md`、`backend/shen_interface.md`、`shenchang_prompt.md`、`README.md`

## ADDED Requirements

### Requirement: 前台页面与导航
系统 SHALL 提供 PC 端家居好物网站，前台不少于 8 个页面，每页含页头、主体、页脚，`index.html` 汇总全部已完成页面入口；品牌名「家居好物」，文件头注释含姓名、学号、时间。

#### Scenario: 首页导航完整
- **WHEN** 用户打开 `index.html`
- **THEN** 可看到轮播、分类、热门商品卡片，并能点击进入列表、详情、搜索、AI 顾问、登录、注册、我的、关于等页面

### Requirement: 商品列表 / 详情 / 搜索
系统 SHALL 提供分页商品列表、按 URL `id` 加载的详情页与关键词搜索页，数据均来自后端接口，统一返回 `{ code, msg, data }`。

#### Scenario: 详情页 URL 传参
- **WHEN** 访问 `detail.html?id=3`
- **THEN** 页面用 `URLSearchParams` 解析 id，调用 `/api/goods/detail?id=3` 渲染商品详请，并展示相似商品推荐

### Requirement: 登录注册与鉴权
系统 SHALL 提供登录、注册页面与接口，密码 MD5 加密存储，登录成功返回 token 并保存到 `localStorage`；后台页面与管理接口未携带有效 token 时跳转登录页或返回 401。

#### Scenario: 未登录访问后台
- **WHEN** 清除 token 后访问 `admin-dashboard.html` 或调用管理接口
- **THEN** 页面跳转 `admin-login.html`，接口返回 `code: 401`

### Requirement: 后台管理与仪表盘
系统 SHALL 对商品、分类、用户 3 个实体提供列表、搜索、分页、新增、编辑、删除；仪表盘图表数据来自 `/api/admin/stat/dashboard` 真实统计（商品分类数量、AI 咨询次数），不得写死。

#### Scenario: 管理端入口
- **WHEN** 已登录用户打开 `profile.html`
- **THEN** 页面「我的」中展示「管理端首页」链接，可跳转 `admin-dashboard.html`

### Requirement: LLM 家居顾问
系统 SHALL 提供 `ai-advisor.html`，表单收集户型、风格、预算、人群、问题，提交后端 `/api/ai/generate-suggest`；后端读取 `.env` 中硅基流动 Key 调用大模型并返回结构化 JSON（summary、tips、recommendGoods），同时写入 `shen_ai_chat`；调用失败时使用相似度算法兜底返回本站真实商品。

#### Scenario: 生成建议
- **WHEN** 用户提交「两室一厅 / 原木风 / 3000 元 / 三口之家」
- **THEN** 页面渲染方案总结、选购贴士与带商品 id 的推荐卡片，点击可跳转 `detail.html?id=xx`

### Requirement: 相似度算法
系统 SHALL 实现多特征加权相似度算法并暴露 `GET /api/goods/similar?id=xx`，排除自身后按得分降序返回 top5，用于详情页推荐与 AI 兜底。

#### Scenario: 相关好物
- **WHEN** 打开任一商品详情页
- **THEN** 展示 5 个相似商品，得分按 分类 / 标签 / 价格 / 材质 加权计算

### Requirement: 交互、动效与资源本地化
系统 SHALL 实现不少于 6 个 JS 效果（轮播、tab、滚动监听、本地存储、表单校验、搜索过滤、loading）与不少于 3 处动画（canvas、transition、animation 至少 2 种）；所有图片、图标、字体、ECharts/Swiper 均本地存放，不使用任何 CDN。

#### Scenario: 资源检查
- **WHEN** 检查页面源码
- **THEN** 不存在 `http(s)://` 引用的 CSS/JS/字体/图片资源

### Requirement: 文档与记录
系统 SHALL 维护 `shenchang_prompt.md`（≥10 条，含时间/模型/提示词）、`backend/shen_interface.md`（路径、方法、参数示例、响应示例）、`Shen_database.md`（按顺序建表 SQL + 测试数据，可独立重建库）。

#### Scenario: 记录完整
- **WHEN** 按 `Shen_database.md` 在新机器执行 SQL
- **THEN** 可得到结构与测试数据一致的数据库，且每个接口在接口文档中有请求与响应示例
