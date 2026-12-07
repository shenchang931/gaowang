<!--
姓名：沈畅 | 学号：24001010931 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
-->

# 开发指令记录（shenchang_prompt.md）

> 记录规则：每次向 AI 发出开发指令后追加，格式：时间 | 提示词全文 | 大模型名称

---

## 2026-11-30

- 时间：2026-11-30
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
请初始化本项目：
1、git init +.gitignore （排除 node modules、.env) +首次提交
2、按AGENTS.md 规则创建前后端目录骨架、安装依赖、
3、创建前端首页index.html，包括姓名（沈畅）、学号（24001010931）、项目名称（素物家居）、项目类别（自选），所有完成的html页面的超链接。有canvas背景动画。主体是页面链接导航。页面美观。
4、创建readme.md，在根目录下，包括学号、姓名。
```

## 2026-11-30

- 时间：2026-11-30
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
创建运行后台的bat文件，在根目录下。
```

## 2026-11-30

- 时间：2026-11-30
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
（四）测试数据库链接
创建database.html页面，输入用户名，密码，链接数据库，数据库使用mysql，成功和错误都有提示，默认用户名root，密码123456。
```

## 2026-12-07

- 时间：2026-12-07
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
实现「家居好物」项目全部业务接口（Task 2 + Task 7 后端 + Task 9 后端 + Task 10/11 后端），供前端页面调用。
要求：统一响应 {code,msg,data}；命名以 shen_ 开头；MVC 分层（shen_routes/shen_controllers/shen_middlewares/shen_utils）；
使用 shen_pool 参数化查询，分页默认 page=1 size=8、上限 50；金额转 Number、时间返回字符串；
MD5 密码、Token（base64url(JSON)+HMAC-SHA256、7 天有效、JWT_SECRET 从 .env 读取）。
接口：
1 GET /api/category/list
2 GET /api/goods/list?page&size&categoryId
3 GET /api/goods/detail?id
4 GET /api/goods/search?kw&page&size
5 GET /api/goods/similar?id（分类0.4/标签Jaccard0.35/价格0.15/材质0.1，top5）
6 POST /api/user/register
7 POST /api/user/login
8 GET /api/user/info（需 token）
9 POST /api/ai/generate-suggest（硅基流动 DeepSeek-V4-Flash，30 秒超时，失败用相似度算法兜底并写 shen_ai_chat）
10 管理接口：商品/分类/用户 CRUD + GET /api/admin/stat/dashboard（近 7 天对话趋势）
11 保留 /api/shen_health、/api/shen_database_test
另需：.env 追加 SILICONFLOW_API_KEY、JWT_SECRET；追加 shen_interface.md；启动服务逐项验证并停止服务。
```

## 2026-12-07

- 时间：2026-12-07
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
/spec 项目说明.txt 其他信息.txt 高级网页设计I 三级项目实验指导书.docx，完成项目的规划，项目是pc端，项目名称家居好物的制作，管理端首页地址加在我的页面中。
```

## 2026-12-07

- 时间：2026-12-07
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
建立 MySQL 数据库 shen_home_goods 与四张表 shen_category、shen_goods、shen_user、shen_ai_chat（表名与字段以 shen_ 开头），
分类 8 条、商品 24 条（覆盖 8 个分类、价格 59~3299、含 tags 与 material）、用户 20 条（admin 为管理员、密码 md5 123456）、AI 记录 20 条（合法 JSON、近 7 天），
追加 Shen_database.md（可独立重建库），新增 backend/shen_config/shen_mysql.js 连接池，更新 .env 的 DB_NAME。
```

## 2026-12-07

- 时间：2026-12-07
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
前端公共框架与本地库：把 ECharts、Swiper、animate.css、iconfont（remixicon）下载到 frontend/js、frontend/css、frontend/fonts，禁止 CDN；
创建 frontend/css/shen_common.css 与 frontend/js/shen_common.js，提供 shen_apiGet/shen_apiPost/shen_getToken/shen_setToken/shen_getUser/shen_showToast/shen_initHeader/shen_initBackToTop/shen_requireAdmin 等；
统一页头页脚结构与导航链接，品牌改为「家居好物」，更新 readme.md。
```

## 2026-12-07

- 时间：2026-12-07
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
重写首页 index.html：本地 Swiper 轮播（3 张本地 banner，自动播放+指示点）、分类 tab（接口驱动）、热门商品卡片（/api/goods/list）、特色入口、项目信息条、
canvas 粒子背景动画、滚动吸顶、返回顶部、卡片 hover transition、轮播文案 animation；导航写入全部页面超链接，PC 端亮色原木风格。
```

## 2026-12-07

- 时间：2026-12-07
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
创建 list.html 商品列表页与 search.html 搜索页：分类筛选（/api/category/list）、价格排序、分页（/api/goods/list）、关键词搜索与高亮（/api/goods/search）、
搜索历史 localStorage、loading/empty 状态、卡片 hover 动效，页面含完整页头页脚与面包屑。
```

## 2026-12-07

- 时间：2026-12-07
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
创建 detail.html 商品详情页：用 URLSearchParams 解析 id 并调用 /api/goods/detail，渲染大图、标题、价格、分类、材质、库存、标签、完整描述；
支持收藏与浏览历史 localStorage；调用 /api/goods/similar?id=xx 渲染 top5 相关好物并显示相似度；商品不存在时展示空状态。
```

## 2026-12-07

- 时间：2026-12-07
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
创建 login.html、register.html、profile.html：登录注册表单正则校验、调用 /api/user/login 与 /api/user/register，
token 存 localStorage、管理员登录跳 admin-dashboard.html；个人中心展示用户信息、收藏与浏览历史、退出登录，
并在「我的」页面显著位置增加「管理端首页」入口链接指向 admin-dashboard.html（同时提供商品/分类/用户管理快捷入口）。
```

## 2026-12-07

- 时间：2026-12-07
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
创建 ai-advisor.html AI 家居顾问页：表单（户型/风格/预算/人群/需求），调用 POST /api/ai/generate-suggest；
请求中 loading 旋转动画、超时与失败降级为预设建议、shen_fallback 提示条、结果渲染 summary/tips/推荐商品卡片并跳 detail.html?id=xx；
前端代码不得出现任何 API Key。
```

## 2026-12-07

- 时间：2026-12-07
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
创建后台 5 个页面：admin-login.html、admin-dashboard.html（ECharts 饼图与折线图，数据来自 /api/admin/stat/dashboard）、
admin-goods.html、admin-category.html、admin-user.html；统一侧边栏布局与 admin 鉴权守卫，
三个实体均支持列表/搜索/分页/新增/编辑/删除，管理接口未登录返回 401 并跳转登录页。
```

## 2026-12-07

- 时间：2026-12-07
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
整理项目文档与发布：补齐 shenchang_prompt.md 提示词记录（不少于 10 条）、检查 backend/shen_interface.md 与 Shen_database.md 与代码一致，
更新 readme.md 运行步骤，确认 .gitignore 排除 node_modules 与 .env，分阶段 git 提交（feat/fix/docs 前缀，至少 3 次）。
```

## 2026-12-07

- 时间：2026-12-07
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
（上传两张截图）后端控制台报错：分类查询失败 / 商品列表查询失败，MySQL 提示
Server requested authentication using caching_sha2_password, which needs the server's RSA public key...
需要修复该问题，使首页分类与商品列表接口恢复正常。
```

- 修改说明：在 `backend/shen_config/shen_mysql.js` 的连接池配置中增加 `allowPublicKeyRetrieval: true`，解决 MySQL 8 `caching_sha2_password` 认证导致的 500 错误。

## 2026-12-07

- 时间：2026-12-07
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
（上传品牌图标显示为方框/破图的截图）帮我把这个换成对应的图标，所有这样形状的都换成对应的图标。
```

- 修改说明：将页头/页脚、登录注册页、后台侧边栏、database.html 中深色圆形品牌标记内的 iconfont 图标 `<i class="ri-home-smile-2-line">` 全部替换为内联 SVG 房子图标（`.shen_brand__icon`，20×20，不依赖字体），并在各页 CSS 中补充尺寸规则。

## 2026-12-07

- 时间：2026-12-07
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
这个网站的首页要模仿一个网站来做，帮我修改这个首页并且帮我找到合适的网站
```

- 修改说明：选定对标宜家 IKEA 中国官网（ikea.cn），重写 `frontend/index.html`、`shen_index.css`、`shen_index.js`：顶部服务细条、白色吸顶导航 + 胶囊搜索、Hero 大图轮播（圆点/箭头/5s 自动播放）、分类快捷入口、精选好物 tab + 商品网格、灵感空间双卡、服务保障条、多列页脚。

## 2026-12-07

- 时间：2026-12-07
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
你模仿的也不像啊，要求尽量一模一样
```

- 修改说明：抓取宜家中国官网首页真实规格（配色 #0058A3/#FFDA1A/#111/#484848/#f5f5f5，公告条 40px、页头 96px、导航 56px、Hero 1200×560），深度复刻首页：蓝黄 SVG logo、胶囊搜索框、必逛好物 4 张彩色标题条卡片、房间探索 6 卡、精选好物商品网格、灵感 3 卡、服务 4 卡、会员俱乐部、浅灰多列页脚、客服/回顶悬浮按钮。

## 2026-12-07

- 时间：2026-12-07 15:57
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
用户的浏览器无法加载本地 remixicon 字体：所有 <i class="ri-xxx-line"></i> 图标显示为方框。要求彻底摆脱图标字体依赖，把全站正在使用的 ri-* 图标改为基于内联/本地 SVG 的 CSS mask 图标，外观保持一致。
扫描 frontend 下 .html/.js 收集全部 ri-* class（排除 ri-lg/ri-sm 尺寸类），逐个下载 SVG 到 frontend/images/icons/<class>.svg（来源 api.iconify.design/ri/<name>.svg），
生成 frontend/css/shen_icons.css（基础规则 + 每个图标的 ::before{content:""} 与 mask-image），并在这 15 个页面 remixicon.css 之后引入该样式表；自测图标资源 200 且视觉效果正常。
```

- 修改说明：从 Iconify 下载 75 个 ri-* 图标 SVG 至 `frontend/images/icons/`，新建 `frontend/css/shen_icons.css` 用 `background-color: currentColor` + `mask-image` 渲染图标，并在 15 个 HTML 中引入；全站不再依赖 remixicon 字体文件。

## 2026-12-07

- 时间：2026-12-07
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
我要观感更接近，几乎就是和宜家一模一样，并且其他页面也要改成现在这个风格，包括导航栏等等，要和首页看起来很融洽
```

- 修改说明：生成 23 张写实家居图（3 张 hero、4 张促销卡、6 张房间、2 张灵感、8 张商品图）保存到 `frontend/images/photo/` 并裁掉水印，数据库商品封面按分类统一替换为写实图；首页 hero/必逛好物/房间/灵感全部改用写实图；前台 10 个页面与后台 5 个页面统一为宜家视觉（黑色公告条、蓝黄 SVG logo、胶囊搜索、统一导航行、#f5f5f5 卡片与页脚、黑色胶囊按钮、宜家色 ECharts）。

## 2026-12-07

- 时间：2026-12-07
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
配色可以不一样，家居好物这四个字不要黄蓝配色，要有自己的风格，只不过首页的结构要和宜家一样。这几个要一个就行，商品的种类太少图片不要都一样
```

- 修改说明：品牌改为墨绿 #2F4F43 + 陶土 #B87352 + 奶油 #F1ECE4 配色，logo 改为墨绿圆角方块 + 白色房屋图标 + 深墨绿「家居好物」；全站清除宜家蓝黄；导航精简为 7 项（首页/全部商品/AI 家居顾问/关于我们/我的/管理端/数据库）；为 24 件商品分别生成独立写实商品图并逐件更新数据库封面。

## 2026-12-07

- 时间：2026-12-07
- 大模型：Kimi-K3.1-Pro
- 提示词全文：

```text
管理端添加或者删除时序号要变的连续，并且要正序
```

- 修改说明：商品、分类、用户管理列表首列改为按分页位置生成连续正序序号，新增、删除和翻页后自动重排；商品管理接口改为按 shen_id 正序返回。已通过实际页面新增、删除临时用户及三页翻页验证，临时数据已清理。

## 2026-12-07

- 时间：2026-12-07
- 大模型：Kimi-K3.1-Pro
- 提示词全文：

```text
上传到github仓库地址：https://github.com/shenchang931/gaowang
```

## 2026-12-07

- 时间：2026-12-07
- 大模型：Kimi-K3.1-Pro
- 提示词全文：

```text
上传到github仓库地址：https://github.com/shenchang931/gaowang
```
