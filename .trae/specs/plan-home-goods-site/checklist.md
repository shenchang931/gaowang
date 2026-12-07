<!--
姓名：沈畅 | 学号：24001010931 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
-->

# Checklist

- [x] 前台页面不少于 8 个且全部为英文文件名，每页含页头/主体/页脚与 viewport，文件头含姓名、学号、时间
- [x] `index.html` 导航包含全部已完成页面超链接（含管理端首页），品牌名显示「家居好物」
- [x] 列表页支持分类筛选与分页，详情页通过 URL `id` 调用详情接口，搜索页可按关键词过滤
- [x] 数据表 4 张，每表不少于 20 条测试数据，`Shen_database.md` 可独立重建数据库
- [x] 前端接口不少于 5 个（列表、详情、搜索、登录、注册、相似商品、AI、统计），统一返回 `{code,msg,data}`
- [x] 登录注册可用，密码 MD5 存储，token 保存于 localStorage，刷新后保持登录
- [x] 未登录访问后台页面跳转登录页，调用管理接口返回 401
- [x] 后台对商品、分类、用户 3 个实体均具备列表/搜索/分页/新增/编辑/删除
- [x] 仪表盘图表数据来自 `/api/admin/stat/dashboard`，非写死，ECharts 本地引入
- [x] AI 顾问页面可提交表单并渲染结构化建议，推荐卡片可跳转 `detail.html?id=xx`
- [x] LLM Key 仅存在 `backend/.env`，前端源码与网络请求中不可见
- [x] AI 调用失败时页面降级展示兜底推荐，不空白、不报错崩溃
- [x] 相似度算法按 0.4/0.35/0.15/0.1 权重计算，排除自身返回 top5
- [x] `profile.html`（我的）中存在「管理端首页」入口，可跳转 `admin-dashboard.html`
- [x] JS 效果不少于 6 个，动画不少于 3 处且覆盖 transition/animation/canvas 中至少 2 种
- [x] 所有图片、图标、字体、ECharts、Swiper 本地存放，全站无 CDN 引用
- [x] `shenchang_prompt.md` 不少于 10 条记录，`backend/shen_interface.md` 含请求与响应示例
- [x] `.gitignore` 排除 `node_modules/` 与 `.env`，README 含项目概况、技术架构、本地运行步骤
- [x] git 提交不少于 3 次且 message 使用 feat/fix/docs 前缀
