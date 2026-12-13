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

## 2026-12-07

- 时间：2026-12-07
- 大模型：Kimi-K3.1-Pro
- 提示词全文：

```text
根据项目内容填写项目报告
使用已有格式，不确定的地方标红，截图自己截。 `d:\高级网页项目\24001010931 沈畅\高级网页设计I 三级项目报告2026.doc`
```

- 修改说明：使用WPS保留原模板格式并完成报告填写，补充项目基本信息、10项JavaScript效果及触发方式、6处动画参数、LLM调用目的与实测效果、创新点和项目总结；自行截取并嵌入21处真实页面与佐证图片，红色标出开发时间和未部署独立网站等待确认事项。原DOC已更新，同时生成DOCX版本；WPS验证为15页、2个表格、21处图片，DOC重新打开与转换测试通过。AI顾问实测新增咨询记录ID 26，对应SQL已追加到Shen_database.md。

- 时间：2026-12-07
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
项目截图截的页面再全一点，接口测试截图没有显示
```

- 修改说明：按反馈重截取报告中的页面截图与接口测试截图。使用 puppeteer-core 驱动系统 Edge，对首页、全部商品、商品详情、个人中心、登录、注册、AI 顾问、数据库测试、后台仪表盘/商品/分类/用户共 13 个页面截取整页（fullPage）截图，替换原先仅 1092×737 视口顶部的裁剪图；新建临时接口测试页实测 GET /api/goods/list（返回 code=0 与真实商品数组）和未携带 Token 访问 GET /api/admin/stats（返回 code=401 与“未登录或登录已过期，请先登录”），替换原两张空白的接口测试图。按各图真实比例重设文档内图片显示尺寸（宽统一 14.22cm，高按比例），重新打包 docx 并经 WPS 转换同步更新 .doc。WPS 验证：21 页、21 张内嵌图片、2 个表格，打开与重新转换均正常。重测过程中 AI 顾问新增咨询记录 ID 27–29，已追加到 Shen_database.md。

- 时间：2026-12-10
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
帮我整合 iconfont 到项目里
```

- 修改说明：将用户在 `D:\高级网页\font\` 下提前下载好的 iconfont 资源（iconfont.ttf/.woff/.woff2 三档字体 + iconfont.css）整合到素物家居前端。字体文件复制到 `frontend/fonts/` 与 remixicon 同目录；iconfont.css 复制为 `frontend/css/shen_iconfont.css`，并将 @font-face 中字体引用从同目录改为相对路径 `../fonts/iconfont.xxx`，使 css/fonts 跨目录部署正常解析。批量修改全部 15 个 HTML 页面，在 remixicon.css 之后追加 `./css/shen_iconfont.css` 引入，两套图标库并存互不干扰。iconfont.css 提供 20 个类名（icon-shouye/fenlei/sousuo/gouwuche/dingdan/gerenzhongxin/denglu/shangcheng/shoucang/fanhui/liebiao/zhuye/caidan/wode/tongzhi/bangzhu/shezhi/yijianfankui/gengduo），可直接用 `<i class="iconfont icon-xxx"></i>` 调用。后端 express.static 正确暴露 fonts/ 与 css/ 目录，浏览器实测字体加载成功（document.fonts.check 返回 true），20 个图标全部可渲染，remixicon 未受影响。临时测试页 shen_iconfont_test.html 已删除。

- 时间：2026-12-10
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
将一些图标换成我刚加进的图标的文件夹
```

- 修改说明：按用户意图（iconfont 字体文件有的语义就替换掉原 Remixicon），重新将 iconfont.ttf/.woff/.woff2 复制到 `frontend/fonts/`、iconfont.css 复制为 `frontend/css/shen_iconfont.css` 并修正 @font-face 路径为 `../fonts/iconfont.xxx`；批量向 15 个 HTML 页面在 remixicon.css 之后追加 shen_iconfont.css 引入。然后以 iconfont 20 个类的语义做映射表（如 ri-search-*→icon-sousuo、ri-heart-*→icon-shoucang、ri-home-*→icon-shouye、ri-shopping-bag-3-line→icon-gouwuche、ri-price-tag-3-line→icon-fenlei、ri-user-*-line→icon-gerenzhongxin、ri-arrow-left-*-line→icon-fanhui、ri-fire-line→icon-good、ri-arrow-right-*-line→icon-gengduo 等），两轮脚本替换覆盖 HTML class="..." 形式和 JS 中字符串常量 `"ri-xxx"` / `'ri-xxx'` 形式，共修改 21 个文件、约 133 处。iconfont 没有对应语义的 Remixicon（如 ri-lock-2-line、ri-eye-line、ri-checkbox-circle-line、ri-delete-bin-*-line、ri-edit-line、ri-refresh-line、ri-dashboard-line、ri-pie-chart-line、ri-money-cny-circle-line 等后台操作/状态图标）全部保留，不强行替换。浏览器实测 font-family=iconfont 字体已加载、首页导航栏 icon-shouye/icon-sousuo/icon-tongzhi/icon-shangcheng 均非零尺寸正常渲染。

- 时间：2026-12-10
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
将24001010931 沈畅这个文件夹里面没有用的都删掉
```

- 修改说明：先对整个项目做依赖分析（遍历 frontend/ backend/ 所有 html/js/css 代码，对候选资源做字符串引用匹配），确认无任何代码引用后再删除，避免误删。共清理：①项目根目录 `font/` 文件夹（iconfont 下载源文件 8 个：demo.css、demo_index.html、iconfont.css/js/json、iconfont.ttf/woff/woff2）——已复制到 frontend/fonts 和 frontend/css/shen_iconfont.css，根目录源文件完全无引用；②`frontend/images/goods/` 目录整个删除——24 个商品占位 SVG 无任何代码引用（实际商品图全部用的是 images/photo/shen_goods_XX.jpg 真实商品图）；③`.trae/specs/` 目录删除——Trae IDE 规划阶段留下的中间产物，项目已完成。删除全部走回收站可恢复。清理后启动后端验证首页 HTTP=200、title 正常，项目完整可用。保留的文件：frontend/images/icons/（75 个 SVG 全部被 remixicon 等代码引用）、backend/node_modules/（运行时依赖）、backend/.env、所有 shen_*.md/.txt/.docx、AGENTS.md、项目说明等。

- 时间：2026-12-10
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
这个ai给我推的东西都不对啊
```

- 修改说明：用户反馈 AI 家居顾问推荐的 reason 文案与实际商品完全不匹配（比如台灯 reason 写地毯、砧板写边几、扫地机器人写置物架）。直接调接口定位：商品名和价格正确，只有 reason 错位。根因在 `shen_controllers/shen_ai_controller.js` 的系统提示词——之前只把商品 id 列表传给 AI，没告诉它每个 id 对应什么商品，AI 选了正确 id 但 reason 是"脑补"的。修复：把 `shen_idList`（纯 id）换成 `shen_goodsCatalog`，为每件商品生成 `"id=5,"简约原木茶几"(客厅家具,￥899)"` 格式（含 id、商品标题、分类名、价格），让 AI 明确知道每个 id 是什么；同时在 prompt 里强调"每个 reason 必须描述它所对应的那件具体商品，不能写其他品类的"。重启后端实测，AI 返回的 5 件商品 reason 全部与商品精准匹配（奶油地毯→地毯描述、亚麻抱枕→抱枕描述、原木收纳架→收纳架描述、金属边几→边几描述、干花摆件→干花描述）。

- 时间：2026-12-10
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
还是会给我一些无关的
```

- 修改说明：在上次 AI reason 错位修复（把商品 title/category/price 传给 AI + prompt 约束 reason 必须对应具体商品）基础上，用户反馈"还是会给我一些无关的"——即 AI 选了完全不搭的品类（原木风客厅推了电子设备/砧板/花盆）。根因：24 件商品全开放给 AI 选择，靠 prompt 约束品类不够强。修复方案：在 `shen_controllers/shen_ai_controller.js` 的 AI 调用前新增**候选池硬过滤层**，四步流程：①按风格关键词筛（商品 title/tags 含用户风格词）；②按空间匹配品类（客厅→客厅家具/软装布艺/收纳用品/灯具照明；卧室→卧室家具/软装布艺/灯具照明；以此类推，共 7 种空间映射）；③按需求关键词追加（收纳/照明/软装/绿植/智能/儿童/温暖/舒适 → 对应品类集合做并集）；④预算兜底（排除超预算商品，留 +50% 余地）。最终候选池至少 6 件、最多 12 件（控制 prompt token 长度）。prompt 措辞从"从以下真实商品中选择"改为"从以下候选商品中选择，禁止选列表外的 id"；兜底 `shen_buildFallback` 也从 shen_allGoods 改为 shen_candidate，两层都走过滤。实测两个场景：原木风客厅收纳 5000 预算 → 5 件全是收纳/灯具（无厨房/花盆/清洁）；北欧风卧室 2000 预算 → 收纳品+灯具，全匹配需求。

- 时间：2026-12-10
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
我要他推荐桌子就只推荐桌子
```

- 修改说明：用户进一步要求 AI 推荐必须精确到品类级——提"桌子"就只给桌子，不能混进收纳或灯具。原候选池过滤是"空间+风格+关键词"的宽匹配并集，即使用户提了具体品类词（桌子），由于没走精确品类匹配分支，还是会拉进多个品类。重写 [shen_ai_controller.js](file:///d:/高级网页项目/24001010931%20沈畅/backend/shen_controllers/shen_ai_controller.js#L288-L425) 的候选池过滤逻辑：

1. 建立 `shen_preciseCat` 精确品类词典（56 个关键词 → 7 大品类）：
   - 家具：桌子/书桌/餐桌/茶几/边几/床头柜/床/床头/沙发/凳/椅 → 客厅家具/卧室家具
   - 灯具：灯/台灯/落地灯/吸顶灯/吊灯/壁灯/照明 → 灯具照明
   - 收纳：收纳/整理/储物/置物/筐/箱/衣柜 → 收纳用品
   - 软装：地毯/抱枕/窗帘/床品/软装/布艺 → 软装布艺
   - 花植：花/绿植/花盆/花艺/干花/盆栽 → 绿植花艺
   - 餐厨：餐具/碗/碟/筷/砧板/杯 → 餐厨用品
   - 智能：智能/扫地/清洁/门锁 → 智能家居

2. **两层决策模式**：
   - `precise` 精确模式：当用户输入命中任意精确品类词时（`shen_hitCats.size > 0`），**只从命中的品类集合里选商品**，完全跳过空间宽匹配；同品类内附加风格词缩圈（若有）。
   - `broad` 宽匹配模式：仅当用户没提具体品类时才走——空间→品类映射 + 风格词匹配 + 并集。

3. 预算兜底（+50%）、规模限制（精确模式保底全品类、宽模式保底前 12 件）。

实测 4 场景（PowerShell 必须用 UTF-8 二进制发 body，否则中文字节变问号、全走 broad）：
- 桌子 → 茶几/边几/床头柜 ✅ 全家具，无收纳/灯具
- 灯 → 落地灯/吸顶灯/台灯 ✅ 全灯具
- 收纳 → 多层收纳架/藤编筐/抽屉收纳箱 ✅ 全收纳
- 花盆 → 陶瓷花盆/仿真龟背竹/干花 ✅ 全绿植花艺

另外：之前 PowerShell Invoke-RestMethod 用系统默认 GBK 发 JSON body 导致 Node.js 收到问号，这只是**测试工具编码问题**。实际用户在浏览器 AI 顾问页面 POST JSON 默认 UTF-8 正确，不受影响。

## 2026-12-13

- 时间：2026-12-13 19:08:58
- 大模型：Tencent Hunyuan Hy
- 提示词全文：

```text
将和项目相关的再次上传到GitHub上
```

- 修改说明：核对本地与 GitHub 仓库差异后，提交前端封面路径由已删除的商品占位 SVG 统一改为真实图片 `./images/photo/shen_goods_XX.jpg`、管理端封面预览同步更新，以及旧横幅/重复商品图/未使用动画样式文件的清理；同步更新项目报告文档，并追加本次指令记录。`.env` 仍由 `.gitignore` 排除，未上传任何数据库凭据。
