<!--
姓名：沈畅 | 学号：24001010931 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
-->

# Shen_database.md — 素物家居数据库结构与测试数据

> 数据库：`shen_home_goods`（utf8mb4 / utf8mb4_general_ci）
> 本文件按执行顺序完整记录建库、建表与测试数据 SQL，可仅凭此文件在新机器重建数据库。
> 本机 `backend/.env` 配置与此一致：`DB_HOST=localhost`、`DB_PORT=3306`、`DB_USER=root`、`DB_NAME=shen_home_goods`（密码仅存于 `.env`，不在此记录）。

## 一、建库建表

```sql
-- 姓名：沈畅 | 学号：24001010931 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS shen_home_goods
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_general_ci;

USE shen_home_goods;

DROP TABLE IF EXISTS shen_ai_chat;
DROP TABLE IF EXISTS shen_goods;
DROP TABLE IF EXISTS shen_user;
DROP TABLE IF EXISTS shen_category;

CREATE TABLE shen_category (
  shen_id INT NOT NULL AUTO_INCREMENT COMMENT '分类主键',
  shen_name VARCHAR(50) NOT NULL COMMENT '分类名称',
  shen_sort INT DEFAULT 0 COMMENT '排序值',
  PRIMARY KEY (shen_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='商品分类表';

CREATE TABLE shen_goods (
  shen_id INT NOT NULL AUTO_INCREMENT COMMENT '商品主键',
  shen_title VARCHAR(100) NOT NULL COMMENT '商品标题',
  shen_cover VARCHAR(255) DEFAULT NULL COMMENT '封面相对路径',
  shen_price DECIMAL(10,2) NOT NULL COMMENT '价格',
  shen_description TEXT COMMENT '商品描述',
  shen_category_id INT NOT NULL COMMENT '所属分类ID',
  shen_tags VARCHAR(255) DEFAULT NULL COMMENT '标签（英文逗号分隔）',
  shen_material VARCHAR(30) DEFAULT NULL COMMENT '材质',
  shen_stock INT DEFAULT 0 COMMENT '库存',
  shen_create_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (shen_id),
  KEY idx_shen_category_id (shen_category_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='商品表';

CREATE TABLE shen_user (
  shen_id INT NOT NULL AUTO_INCREMENT COMMENT '用户主键',
  shen_username VARCHAR(50) NOT NULL COMMENT '用户名',
  shen_password VARCHAR(64) NOT NULL COMMENT '密码（md5）',
  shen_email VARCHAR(100) DEFAULT NULL COMMENT '邮箱',
  shen_role VARCHAR(20) DEFAULT 'user' COMMENT '角色',
  shen_create_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  PRIMARY KEY (shen_id),
  UNIQUE KEY uk_shen_username (shen_username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='用户表';

CREATE TABLE shen_ai_chat (
  shen_id INT NOT NULL AUTO_INCREMENT COMMENT '记录主键',
  shen_user_input TEXT COMMENT '用户提问',
  shen_llm_result TEXT COMMENT '大模型返回结果（JSON字符串）',
  shen_create_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '咨询时间',
  PRIMARY KEY (shen_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='AI 咨询记录表';
```

## 二、测试数据（分类 8 条）

```sql
INSERT INTO shen_category (shen_name, shen_sort) VALUES
('收纳用品', 1),
('客厅家具', 2),
('卧室家具', 3),
('灯具照明', 4),
('软装布艺', 5),
('餐厨用品', 6),
('绿植花艺', 7),
('智能家居', 8);
```

## 三、测试数据（商品 24 条）

```sql
INSERT INTO shen_goods (shen_title, shen_cover, shen_price, shen_description, shen_category_id, shen_tags, shen_material, shen_stock, shen_create_at) VALUES
('北欧原木风多层收纳架', './images/goods/shen_goods_01.svg', 269.00, '选用北美进口橡胶木打造，三层开放式设计搭配弧形边角，兼顾承重与安全。可放置书籍、绿植与杂物，让小户型客厅也能保持清爽整洁，安装仅需拧紧八颗螺丝。', 1, '原木风,收纳,客厅,小户型', '实木', 120, '2026-11-20 09:10:00'),
('日式藤编收纳筐三件套', './images/goods/shen_goods_02.svg', 129.00, '手工编织的天然藤条收纳筐，透气不闷潮，三件不同尺寸可叠放收纳衣物、玩具与零食。浅棕色纹理百搭日式与北欧家装，闲置时也能当装饰摆件，是衣柜整理的实用帮手。', 1, '藤编,收纳,日式,衣柜', '藤编', 200, '2026-11-20 09:20:00'),
('透明抽屉式衣柜收纳箱', './images/goods/shen_goods_03.svg', 89.00, '高透亚克力抽屉式收纳箱，抽拉顺滑不夹手，透明设计一眼看清衣物位置。可叠放组合，适配衣柜、床底与书桌下方，防尘防潮，换季衣物分类收纳再也不怕找不到。', 1, '亚克力,衣柜收纳,防尘,小户型', '塑料', 300, '2026-11-20 09:30:00'),
('北欧实木布艺三人沙发', './images/goods/shen_goods_04.svg', 3299.00, '三人位北欧布艺沙发，高密度回弹海绵坐垫久坐不塌，可拆洗棉麻面料亲肤透气。实木框架承重稳固，浅灰色调适配多种客厅风格，是追剧、待客与午后小憩的舒适选择。', 2, '北欧风,布艺,客厅,沙发', '布艺', 15, '2026-11-21 10:00:00'),
('简约原木茶几', './images/goods/shen_goods_05.svg', 899.00, '整块白蜡木拼接的原木茶几，天然木纹清晰温润，圆角处理避免磕碰。桌面平整易打理，下层隔板可收纳杂志遥控器，搭配布艺沙发与原木地板，营造安静松弛的居家氛围。', 2, '原木风,茶几,简约,客厅', '实木', 40, '2026-11-21 10:15:00'),
('轻奢金属圆形边几', './images/goods/shen_goods_06.svg', 459.00, '碳钢金属框架搭配哑光烤漆台面，轻盈却稳固。直径四十五厘米的圆形小巧台面，放在沙发边随手放咖啡与手机刚刚好，也能作为床头边几点缀轻奢风格的客厅与卧室。', 2, '轻奢,金属,边几,小户型', '金属', 60, '2026-11-21 10:30:00'),
('橡木双人床架 1.8 米', './images/goods/shen_goods_07.svg', 2599.00, '精选橡木实木床架，排骨架加密设计承重均匀，翻身不异响。一点八米加大床面适合双人使用，床头弧形靠背贴合腰背曲线，原木色调让卧室更温暖，睡个好觉从一张好床开始。', 3, '橡木,双人床,卧室,原木风', '实木', 12, '2026-11-22 11:00:00'),
('现代简约岩板床头柜', './images/goods/shen_goods_08.svg', 599.00, '现代简约岩板床头柜，耐磨耐刮易清洁，双层抽屉满足手机、眼镜与小物件的收纳。窄体设计节省卧室空间，搭配金属拉手质感十足，与各类床品与地板颜色都能自然融合。', 3, '现代简约,床头柜,卧室,岩板', '实木', 35, '2026-11-22 11:15:00'),
('折叠布艺储物床尾凳', './images/goods/shen_goods_09.svg', 399.00, '布艺软包床尾凳，内部隐藏大容量储物空间，可收纳换季被褥与行李箱。加厚坐垫坐着换鞋也舒适，不用时可折叠收进床底，小户型卧室收纳与休息一举两得。', 3, '布艺,储物,小户型,卧室', '布艺', 50, '2026-11-22 11:30:00'),
('原木风落地阅读灯', './images/goods/shen_goods_10.svg', 429.00, '原木与金属结合的落地灯，三档色温可调，暖光适合阅读与睡前放松。灯杆高度可微调，灯头角度灵活转动，放在沙发旁或床头角落，为客厅添一份温柔的光。', 4, '原木风,落地灯,阅读灯,客厅', '实木', 45, '2026-11-23 13:00:00'),
('智能调光吸顶灯', './images/goods/shen_goods_11.svg', 699.00, '支持手机与语音控制的智能吸顶灯，无级调光调色，从明亮白光到温馨暖黄一键切换。超薄灯体贴合天花板，防蓝光护眼设计适合卧室与书房，让居家照明更省心。', 4, '智能,吸顶灯,卧室,调光', '塑料', 80, '2026-11-23 13:20:00'),
('复古玻璃台灯', './images/goods/shen_goods_12.svg', 189.00, '复古玻璃灯罩搭配黄铜色灯座，光线透过磨砂玻璃柔和散开，营造温馨的床头氛围。触摸式开关操作简单，小巧体积不占空间，是卧室与客厅角落的点睛之笔。', 4, '复古,玻璃,台灯,床头', '玻璃', 100, '2026-11-23 13:40:00'),
('奶油风仿羊绒地毯', './images/goods/shen_goods_13.svg', 799.00, '奶油色仿羊绒地毯，触感柔软细腻，短绒工艺不易掉毛，赤脚踩上去温暖舒适。一米六乘两米三的大尺寸铺满客厅，防滑底背不移位，为空间增添柔和的高级感。', 5, '奶油风,地毯,客厅,软装', '布艺', 30, '2026-11-24 14:00:00'),
('亚麻抱枕套四件套', './images/goods/shen_goods_14.svg', 99.00, '亚麻混纺抱枕套，透气亲肤，自然褶皱纹理带出北欧慵懒气质。隐藏式拉链方便拆洗，四种低饱和配色可自由搭配沙发与床铺，换季换个枕套，家里立刻焕然一新。', 5, '亚麻,抱枕,北欧,软装', '布艺', 250, '2026-11-24 14:15:00'),
('双层遮光隔热窗帘', './images/goods/shen_goods_15.svg', 329.00, '双层加厚遮光窗帘，遮光率高达百分之九十五，白天也能安心午睡。隔热降温、隔音降噪，保护隐私。静音滑轨顺滑不卡顿，多色可选，适配卧室与客厅的多种装修风格。', 5, '遮光,窗帘,卧室,隔热', '布艺', 90, '2026-11-24 14:30:00'),
('日式陶瓷碗碟套装', './images/goods/shen_goods_16.svg', 259.00, '日式釉下彩陶瓷餐具套装，含饭碗、汤碗、盘子与筷子共十六件。釉面光滑易清洗，可进微波炉与洗碗机，素雅青灰色调让一日三餐多几分仪式感与生活温度。', 6, '日式,陶瓷,餐具,餐厨', '陶瓷', 110, '2026-11-25 15:00:00'),
('316 不锈钢保温杯', './images/goods/shen_goods_17.svg', 139.00, '316 食品级不锈钢内胆保温杯，六小时长效保温保冷。一键弹盖单手开合，杯口圆润不割嘴，四百五十毫升容量适合通勤与出差，金属磨砂外壳耐磨防滑，随时喝上温水。', 6, '保温杯,不锈钢,通勤,餐厨', '金属', 180, '2026-11-25 15:15:00'),
('整块实木砧板', './images/goods/shen_goods_18.svg', 79.00, '整块实木砧板，厚实不易开裂，双面可用生熟分开。天然木纹美观，切菜不伤刀，边缘设有导流槽防止汁水外溢，悬挂孔方便收纳晾干，是厨房里耐用又安心的好帮手。', 6, '实木,砧板,厨房,餐厨', '实木', 220, '2026-11-25 15:30:00'),
('仿真龟背竹盆栽', './images/goods/shen_goods_19.svg', 119.00, '高仿真龟背竹盆栽，叶片纹理逼真，四季常绿无需浇水打理。配以简约陶瓷花盆，放在客厅电视柜或角落做装饰，为空间注入自然绿意，租房族也能轻松拥有绿植。', 7, '绿植,仿真,客厅,免打理', '塑料', 160, '2026-11-26 16:00:00'),
('干花花束摆件', './images/goods/shen_goods_20.svg', 89.00, 'ins 风干花花束摆件，选用天然干花手工搭配，颜色柔和不易褪色。无需浇水养护，插在玻璃瓶中即成桌面风景，可放餐厅、书桌或床头，为家添一抹安静温柔的氛围。', 7, '干花,花艺,ins风,摆件', '干花', 200, '2026-11-26 16:15:00'),
('北欧陶瓷花盆组合', './images/goods/shen_goods_21.svg', 149.00, '北欧风陶瓷花盆组合，哑光水泥质感纹理，三只不同尺寸可组合摆放。底部配有排水孔与托盘，适合种植多肉、绿萝与小型观叶植物，简洁造型百搭各种家居风格。', 7, '花盆,北欧,多肉,绿植', '陶瓷', 130, '2026-11-26 16:30:00'),
('智能感应小夜灯', './images/goods/shen_goods_22.svg', 59.00, '人体感应小夜灯，人来即亮人走渐灭，暖光不刺眼，起夜不打扰家人。磁吸底座可随手取下当手电，Type-C 充电一次可用两个月，贴在走廊、床头与衣柜都很实用。', 8, '智能,夜灯,感应,卧室', '塑料', 300, '2026-11-27 17:00:00'),
('智能指纹密码门锁', './images/goods/shen_goods_23.svg', 1299.00, '智能指纹密码门锁，支持指纹、密码、IC 卡、钥匙与 App 五种开锁方式。半导体指纹识别快速准确，防猫眼撬锁报警，远程查看开门记录，让家人进出更安全更便捷。', 8, '智能,门锁,指纹,安防', '金属', 25, '2026-11-27 17:15:00'),
('扫拖一体智能扫地机器人', './images/goods/shen_goods_24.svg', 1899.00, '扫拖一体智能扫地机器人，激光导航自动规划路线，吸拖同步清洁地板。支持 App 分区清扫与定时任务，自动回充断点续扫，低矮机身可钻进沙发底，解放双手轻松打理全屋。', 8, '智能,扫地机器人,清洁,懒人神器', '塑料', 18, '2026-11-27 17:30:00');
```

## 四、测试数据（用户 20 条，密码统一为 md5('123456')）

```sql
INSERT INTO shen_user (shen_username, shen_password, shen_email, shen_role, shen_create_at) VALUES
('admin', 'e10adc3949ba59abbe56e057f20f883e', 'admin@suwu.com', 'admin', '2026-11-01 08:00:00'),
('shenchang', 'e10adc3949ba59abbe56e057f20f883e', 'shenchang@suwu.com', 'user', '2026-11-02 09:12:00'),
('linxiaoyu', 'e10adc3949ba59abbe56e057f20f883e', 'linxiaoyu@suwu.com', 'user', '2026-11-03 10:25:00'),
('zhaomin', 'e10adc3949ba59abbe56e057f20f883e', 'zhaomin@suwu.com', 'user', '2026-11-04 11:08:00'),
('wangzihan', 'e10adc3949ba59abbe56e057f20f883e', 'wangzihan@suwu.com', 'user', '2026-11-05 13:40:00'),
('liuyang', 'e10adc3949ba59abbe56e057f20f883e', 'liuyang@suwu.com', 'user', '2026-11-06 14:20:00'),
('chenjing', 'e10adc3949ba59abbe56e057f20f883e', 'chenjing@suwu.com', 'user', '2026-11-07 15:05:00'),
('yangfan', 'e10adc3949ba59abbe56e057f20f883e', 'yangfan@suwu.com', 'user', '2026-11-08 16:30:00'),
('huangtian', 'e10adc3949ba59abbe56e057f20f883e', 'huangtian@suwu.com', 'user', '2026-11-09 17:45:00'),
('zhouyi', 'e10adc3949ba59abbe56e057f20f883e', 'zhouyi@suwu.com', 'user', '2026-11-10 08:50:00'),
('wuxinyi', 'e10adc3949ba59abbe56e057f20f883e', 'wuxinyi@suwu.com', 'user', '2026-11-11 09:35:00'),
('xujiale', 'e10adc3949ba59abbe56e057f20f883e', 'xujiale@suwu.com', 'user', '2026-11-12 10:40:00'),
('sunmeng', 'e10adc3949ba59abbe56e057f20f883e', 'sunmeng@suwu.com', 'user', '2026-11-13 11:55:00'),
('zhuyi', 'e10adc3949ba59abbe56e057f20f883e', 'zhuyi@suwu.com', 'user', '2026-11-14 13:10:00'),
('hejing', 'e10adc3949ba59abbe56e057f20f883e', 'hejing@suwu.com', 'user', '2026-11-15 14:05:00'),
('guocheng', 'e10adc3949ba59abbe56e057f20f883e', 'guocheng@suwu.com', 'user', '2026-11-16 15:30:00'),
('mayi', 'e10adc3949ba59abbe56e057f20f883e', 'mayi@suwu.com', 'user', '2026-11-17 16:15:00'),
('luoyao', 'e10adc3949ba59abbe56e057f20f883e', 'luoyao@suwu.com', 'user', '2026-11-18 17:20:00'),
('tangtao', 'e10adc3949ba59abbe56e057f20f883e', 'tangtao@suwu.com', 'user', '2026-11-19 18:05:00'),
('fangxi', 'e10adc3949ba59abbe56e057f20f883e', 'fangxi@suwu.com', 'user', '2026-11-20 19:40:00');
```

## 五、测试数据（AI 咨询记录 20 条）

```sql
INSERT INTO shen_ai_chat (shen_user_input, shen_llm_result, shen_create_at) VALUES
('两室一厅 原木风 预算3000 三口之家，想要收纳好物', '{"summary":"为您搭配一套原木风收纳方案，总价约 2800 元，覆盖客厅与卧室。","tips":["优先利用垂直空间增加收纳","选择可叠放的收纳容器节省面积","客厅尽量选带储物功能的家具"],"recommendGoods":[{"goodsId":1,"reason":"原木多层收纳架适合客厅整理"},{"goodsId":2,"reason":"藤编收纳筐可叠放，适合小户型"},{"goodsId":3,"reason":"透明抽屉箱便于衣物分类"},{"goodsId":5,"reason":"原木茶几与整体风格统一"}]}', '2026-12-01 09:12:00'),
('单身公寓 20 平 预算 1500，想让客厅看起来显大', '{"summary":"用浅色系与轻体量家具扩容，小空间也能通透清爽。","tips":["选择细腿家具减少视觉压迫","镜面与浅色墙面有放大效果","收纳尽量立体化"],"recommendGoods":[{"goodsId":3,"reason":"透明收纳箱可藏进衣柜"},{"goodsId":6,"reason":"金属边几小巧不占地"},{"goodsId":9,"reason":"折叠床尾凳可收起"},{"goodsId":22,"reason":"感应夜灯提升小空间氛围"}]}', '2026-12-01 14:35:00'),
('卧室想要温馨暖光，预算 800，有什么灯具推荐', '{"summary":"暖光 3000K 左右的灯具最适合卧室，预算 800 元足够配齐。","tips":["主灯选可调色温款","床头加一盏小夜灯","避免直射强光"],"recommendGoods":[{"goodsId":10,"reason":"落地灯适合阅读与睡前放松"},{"goodsId":12,"reason":"复古玻璃台灯营造温润氛围"},{"goodsId":22,"reason":"感应夜灯起夜不刺眼"}]}', '2026-12-01 20:05:00'),
('家里有小孩，客厅沙发要耐脏好打理，预算 4000', '{"summary":"推荐可拆洗面料的布艺沙发，搭配易清洁的地毯与窗帘。","tips":["优先选择可拆洗沙发套","地毯选短绒易打理款","窗帘选遮光耐脏深色系"],"recommendGoods":[{"goodsId":4,"reason":"可拆洗棉麻三人沙发"},{"goodsId":13,"reason":"短绒地毯不易藏污"},{"goodsId":15,"reason":"加厚遮光窗帘耐脏"}]}', '2026-12-02 10:20:00'),
('奶油风客厅怎么搭配软装，预算 2000', '{"summary":"奶油风以低饱和暖色为主，地毯、抱枕与窗帘是搭配重点。","tips":["主色控制在三种以内","材质以绒面与亚麻为主","用绿植点缀增加层次"],"recommendGoods":[{"goodsId":13,"reason":"奶油色地毯定调空间"},{"goodsId":14,"reason":"亚麻抱枕套增加层次"},{"goodsId":15,"reason":"浅色窗帘柔和采光"},{"goodsId":19,"reason":"仿真绿植点缀角落"}]}', '2026-12-02 16:40:00'),
('想给卧室换一张大床，1.8 米双人床预算 3000', '{"summary":"3000 元内可选实木床架搭配储物床尾凳，兼顾舒适与收纳。","tips":["床架优先看排骨架承重","床垫与床架高度要协调","留出两侧过道空间"],"recommendGoods":[{"goodsId":7,"reason":"橡木双人床架结实耐用"},{"goodsId":8,"reason":"床头柜配套收纳"},{"goodsId":9,"reason":"床尾凳可收纳被褥"}]}', '2026-12-03 08:50:00'),
('厨房小物件太多，预算 500，怎么收纳', '{"summary":"厨房收纳重在分类与上墙，500 元即可明显改善台面。","tips":["常用物品放触手可及处","生熟砧板分开使用","餐具按使用频率分区"],"recommendGoods":[{"goodsId":2,"reason":"藤编筐收纳干货零食"},{"goodsId":16,"reason":"陶瓷餐具套装统一收纳"},{"goodsId":18,"reason":"实木砧板耐用易挂"}]}', '2026-12-03 13:15:00'),
('新家想买智能家居，预算 5000，从哪些开始', '{"summary":"建议从安防与清洁入手，再补充照明，5000 元可覆盖核心单品。","tips":["先解决门锁与照明","清洁类产品优先扫地机器人","选同一生态便于联动"],"recommendGoods":[{"goodsId":23,"reason":"智能门锁提升安全性"},{"goodsId":24,"reason":"扫地机器人解放双手"},{"goodsId":11,"reason":"智能吸顶灯支持语音控制"},{"goodsId":22,"reason":"感应夜灯使用频率高"}]}', '2026-12-03 19:30:00'),
('租的房子想加绿植，预算 300 又不想养死', '{"summary":"仿真绿植与干花是租房首选，300 元可布置多个角落。","tips":["仿真植物免打理更省心","干花避免阳光直射","花盆选统一色系更整洁"],"recommendGoods":[{"goodsId":19,"reason":"仿真龟背竹四季常绿"},{"goodsId":20,"reason":"干花花束提升氛围"},{"goodsId":21,"reason":"陶瓷花盆组合百搭"}]}', '2026-12-04 11:05:00'),
('北向卧室光线暗，窗帘和灯怎么选', '{"summary":"北向房间宜用浅色透光窗帘配合高亮度可调灯具。","tips":["白天用纱帘引入柔光","主灯选高显色指数","夜间补充局部照明"],"recommendGoods":[{"goodsId":15,"reason":"遮光窗帘可灵活调节"},{"goodsId":10,"reason":"落地灯补充角落光源"},{"goodsId":11,"reason":"吸顶灯亮度足可调色"}]}', '2026-12-04 15:25:00'),
('三口之家餐桌周边需要餐具，预算 600', '{"summary":"一套陶瓷餐具加保温杯与砧板，600 元内满足日常用餐需求。","tips":["餐具选可进洗碗机款","儿童餐具单独收纳","砧板生熟分开"],"recommendGoods":[{"goodsId":16,"reason":"十六件套满足一家三口"},{"goodsId":18,"reason":"实木砧板切配实用"},{"goodsId":17,"reason":"保温杯适合通勤"}]}', '2026-12-04 21:10:00'),
('想给爸妈买礼物，偏实用，预算 1000', '{"summary":"实用型礼物优先保温杯、餐具与护眼照明，1000 元内选择丰富。","tips":["选老人易操作的款式","避免过于复杂的智能设备","包装简洁大方"],"recommendGoods":[{"goodsId":17,"reason":"保温杯老人日常可用"},{"goodsId":16,"reason":"陶瓷餐具套装体面实用"},{"goodsId":12,"reason":"台灯触控开关简单"},{"goodsId":22,"reason":"夜灯方便起夜"}]}', '2026-12-05 09:40:00'),
('客厅 25 平 想要日式极简风，预算 6000', '{"summary":"日式极简以原木与留白为主，6000 元可完成客厅基础配置。","tips":["家具选低矮原木款","颜色以白与木色为主","减少装饰保持留白"],"recommendGoods":[{"goodsId":4,"reason":"布艺沙发色调柔和"},{"goodsId":5,"reason":"原木茶几契合风格"},{"goodsId":10,"reason":"原木落地灯呼应基调"},{"goodsId":13,"reason":"浅色地毯增加温度"}]}', '2026-12-05 14:00:00'),
('刚毕业租房，预算 800 配齐基础软装', '{"summary":"800 元预算可优先解决地毯、抱枕与照明，快速提升居住感。","tips":["先买使用频率高的单品","颜色统一更显整洁","可折叠家具方便搬家"],"recommendGoods":[{"goodsId":14,"reason":"抱枕套便宜出效果"},{"goodsId":3,"reason":"收纳箱解决杂物"},{"goodsId":22,"reason":"夜灯实用不贵"},{"goodsId":2,"reason":"藤编筐可当脏衣篮"}]}', '2026-12-06 10:30:00'),
('卧室收纳不够，衣服没地方放，预算 1000', '{"summary":"用收纳架、抽屉箱与床尾储物凳组合，1000 元内缓解收纳压力。","tips":["按季节分类收纳","透明容器便于查找","利用床下垂直空间"],"recommendGoods":[{"goodsId":1,"reason":"多层收纳架放常穿衣物"},{"goodsId":3,"reason":"抽屉箱分类清晰"},{"goodsId":2,"reason":"藤编筐收纳杂物"},{"goodsId":9,"reason":"床尾凳存换季被褥"}]}', '2026-12-06 17:45:00'),
('家里养猫，沙发和地毯要耐抓易清洁', '{"summary":"养猫家庭适合短绒地毯与可拆洗沙发，减少抓痕与掉毛困扰。","tips":["避免选易勾丝的针织面料","地毯选短绒可水洗","定期清理沙发缝隙"],"recommendGoods":[{"goodsId":4,"reason":"可拆洗沙发套便于清理"},{"goodsId":13,"reason":"短绒地毯不易被抓坏"},{"goodsId":18,"reason":"实木砧板替代塑料更耐用"}]}', '2026-12-06 22:15:00'),
('想要一个能办公又能休闲的客厅角落，预算 2500', '{"summary":"一个边几、一盏落地灯加原木茶几即可打造多功能角落。","tips":["照明要兼顾办公与休闲","桌面保持简洁","收纳藏在视线之外"],"recommendGoods":[{"goodsId":5,"reason":"原木茶几可临时办公"},{"goodsId":6,"reason":"金属边几放咖啡杯"},{"goodsId":10,"reason":"落地灯阅读办公两用"},{"goodsId":1,"reason":"收纳架整理办公杂物"}]}', '2026-12-07 08:20:00'),
('婚房装修，主卧想要轻奢质感，预算 8000', '{"summary":"轻奢主卧重点在床、照明与智能安防，8000 元可打造高级感。","tips":["主色选暖灰与金属色","灯光分层设计","智能门锁提升安全感"],"recommendGoods":[{"goodsId":7,"reason":"橡木床架稳重有质感"},{"goodsId":8,"reason":"岩板床头柜显轻奢"},{"goodsId":11,"reason":"可调光吸顶灯营造氛围"},{"goodsId":23,"reason":"智能门锁安全便捷"}]}', '2026-12-07 12:10:00'),
('预算 2000 想提升居家幸福感，有什么推荐', '{"summary":"从清洁、照明与软装入手，2000 元内即可明显提升日常体验。","tips":["优先解决重复性家务","改善灯光比换家具更有效","软装换季成本低"],"recommendGoods":[{"goodsId":24,"reason":"扫地机器人减少家务"},{"goodsId":11,"reason":"智能灯提升照明体验"},{"goodsId":17,"reason":"保温杯提升通勤体验"},{"goodsId":13,"reason":"柔软地毯提升脚感"}]}', '2026-12-07 15:50:00'),
('南方回南天潮湿，家居用品怎么选，预算 1500', '{"summary":"回南天宜选透气材质、易清洁表面与除湿友好的收纳方案。","tips":["收纳选藤编与透气材质","避免布艺长期贴地","地面保持干燥防滑"],"recommendGoods":[{"goodsId":2,"reason":"藤编筐透气不闷潮"},{"goodsId":3,"reason":"透明箱防尘防潮"},{"goodsId":18,"reason":"实木砧板不易发霉"},{"goodsId":19,"reason":"仿真绿植不受潮气影响"}]}', '2026-12-07 20:35:00');
```

## 六、数据校验结果

| 表名 | 条数 | 说明 |
| --- | --- | --- |
| shen_category | 8 | 覆盖收纳、客厅、卧室、灯具、软装、餐厨、绿植、智能 |
| shen_goods | 24 | 8 个分类各 3 件，价格 59.00~3299.00，4 件超 1000 元 |
| shen_user | 20 | 1 个 admin，其余 19 个 user，密码统一 md5('123456') |
| shen_ai_chat | 20 | 2026-12-01 ~ 2026-12-07 近 7 天，llm_result 均为合法 JSON |

## 三、2026-12-07 商品封面替换为写实家居图

为提升全站视觉还原度（对标宜家官网），按分类把 24 件商品的封面统一替换为本地写实图片（`frontend/images/photo/`）。

```sql
-- 收纳用品
UPDATE shen_goods SET shen_cover = './images/photo/shen_goods_storage.jpg' WHERE shen_category_id = 1;
-- 客厅家具
UPDATE shen_goods SET shen_cover = './images/photo/shen_goods_sofa.jpg' WHERE shen_category_id = 2;
-- 卧室家具
UPDATE shen_goods SET shen_cover = './images/photo/shen_goods_bed.jpg' WHERE shen_category_id = 3;
-- 灯具照明
UPDATE shen_goods SET shen_cover = './images/photo/shen_goods_lamp.jpg' WHERE shen_category_id = 4;
-- 软装布艺
UPDATE shen_goods SET shen_cover = './images/photo/shen_goods_textile.jpg' WHERE shen_category_id = 5;
-- 餐厨用品
UPDATE shen_goods SET shen_cover = './images/photo/shen_goods_tableware.jpg' WHERE shen_category_id = 6;
-- 绿植花艺
UPDATE shen_goods SET shen_cover = './images/photo/shen_goods_plant.jpg' WHERE shen_category_id = 7;
-- 智能家居
UPDATE shen_goods SET shen_cover = './images/photo/shen_goods_smart.jpg' WHERE shen_category_id = 8;
```

执行结果：每类 3 条，共 24 条封面更新完成。

## 四、2026-12-07 商品封面改为逐件独立写实图

为避免同分类商品共用一张图，为 24 件商品分别生成独立写实商品图（`frontend/images/photo/shen_goods_01.jpg` ~ `shen_goods_24.jpg`）。

```sql
UPDATE shen_goods SET shen_cover = './images/photo/shen_goods_01.jpg' WHERE shen_id = 1;
UPDATE shen_goods SET shen_cover = './images/photo/shen_goods_02.jpg' WHERE shen_id = 2;
UPDATE shen_goods SET shen_cover = './images/photo/shen_goods_03.jpg' WHERE shen_id = 3;
UPDATE shen_goods SET shen_cover = './images/photo/shen_goods_04.jpg' WHERE shen_id = 4;
UPDATE shen_goods SET shen_cover = './images/photo/shen_goods_05.jpg' WHERE shen_id = 5;
UPDATE shen_goods SET shen_cover = './images/photo/shen_goods_06.jpg' WHERE shen_id = 6;
UPDATE shen_goods SET shen_cover = './images/photo/shen_goods_07.jpg' WHERE shen_id = 7;
UPDATE shen_goods SET shen_cover = './images/photo/shen_goods_08.jpg' WHERE shen_id = 8;
UPDATE shen_goods SET shen_cover = './images/photo/shen_goods_09.jpg' WHERE shen_id = 9;
UPDATE shen_goods SET shen_cover = './images/photo/shen_goods_10.jpg' WHERE shen_id = 10;
UPDATE shen_goods SET shen_cover = './images/photo/shen_goods_11.jpg' WHERE shen_id = 11;
UPDATE shen_goods SET shen_cover = './images/photo/shen_goods_12.jpg' WHERE shen_id = 12;
UPDATE shen_goods SET shen_cover = './images/photo/shen_goods_13.jpg' WHERE shen_id = 13;
UPDATE shen_goods SET shen_cover = './images/photo/shen_goods_14.jpg' WHERE shen_id = 14;
UPDATE shen_goods SET shen_cover = './images/photo/shen_goods_15.jpg' WHERE shen_id = 15;
UPDATE shen_goods SET shen_cover = './images/photo/shen_goods_16.jpg' WHERE shen_id = 16;
UPDATE shen_goods SET shen_cover = './images/photo/shen_goods_17.jpg' WHERE shen_id = 17;
UPDATE shen_goods SET shen_cover = './images/photo/shen_goods_18.jpg' WHERE shen_id = 18;
UPDATE shen_goods SET shen_cover = './images/photo/shen_goods_19.jpg' WHERE shen_id = 19;
UPDATE shen_goods SET shen_cover = './images/photo/shen_goods_20.jpg' WHERE shen_id = 20;
UPDATE shen_goods SET shen_cover = './images/photo/shen_goods_21.jpg' WHERE shen_id = 21;
UPDATE shen_goods SET shen_cover = './images/photo/shen_goods_22.jpg' WHERE shen_id = 22;
UPDATE shen_goods SET shen_cover = './images/photo/shen_goods_23.jpg' WHERE shen_id = 23;
UPDATE shen_goods SET shen_cover = './images/photo/shen_goods_24.jpg' WHERE shen_id = 24;
```

## 五、2026-12-07 项目报告 LLM 功能实测记录

通过 AI 家居顾问页面提交真实户型、风格、预算和需求描述，成功返回方案总结、选购贴士与站内商品推荐，并写入咨询记录。

```sql
INSERT INTO shen_ai_chat (shen_user_input, shen_llm_result, shen_create_at) VALUES
('{"shen_houseType":"两室一厅","shen_style":"原木风","shen_budget":"5000","shen_people":"三口之家","shen_question":"客厅约20平方米，希望增加原木收纳和柔软软装，注意儿童活动安全，请给出选购建议。"}', '{"summary":"针对20㎡客厅，优先选圆角原木收纳柜、低矮软装防磕碰，搭配柔和布艺与防滑地毯，预算内兼顾实用与安全。","tips":["选圆角或弧形边缘家具，避免儿童磕碰","地毯选短绒防滑款，固定于地面防移位","收纳柜加装安全锁扣，防止儿童夹手或翻倒"],"recommendGoods":[{"shen_goodsId":3,"shen_title":"透明抽屉式衣柜收纳箱","shen_cover":"./images/photo/shen_goods_03.jpg","shen_price":89,"shen_reason":"原木圆角收纳柜，安全且增加储物"},{"shen_goodsId":10,"shen_title":"原木风落地阅读灯","shen_cover":"./images/photo/shen_goods_10.jpg","shen_price":429,"shen_reason":"柔软短绒地毯，防滑舒适还耐脏"},{"shen_goodsId":15,"shen_title":"双层遮光隔热窗帘","shen_cover":"./images/photo/shen_goods_15.jpg","shen_price":329,"shen_reason":"布艺沙发套，可拆洗更亲肤"},{"shen_goodsId":21,"shen_title":"北欧陶瓷花盆组合","shen_cover":"./images/photo/shen_goods_21.jpg","shen_price":149,"shen_reason":"藤编收纳篮，无锐角且轻便"},{"shen_goodsId":8,"shen_title":"现代简约岩板床头柜","shen_cover":"./images/photo/shen_goods_08.jpg","shen_price":599,"shen_reason":"原木边几圆润，适合儿童活动区"}]}', '2026-12-07 20:48:38');
```

执行结果：成功插入 1 条，记录 ID 为 26。

## 六、2026-12-07 报告截图重测 AI 咨询补充记录

为替换报告中不完整的页面截图与缺失的接口测试截图，重新运行站点并通过 AI 家居顾问页面实测，运行时由应用自动写入 shen_ai_chat，新增记录 ID 27–29（表当前总数 29 条，与后台仪表盘截图一致）。

- ID 27、ID 28：PowerShell 命令行直接调用 /api/ai/generate-suggest 的连通性测试。其中 ID 27 外部 LLM 超时触发兜底推荐，ID 28 外部 LLM 返回成功；命令行中文编码导致这两条的输入字段显示为乱码，仅为测试痕迹，不影响页面功能（页面真实提交见 ID 26 与 ID 29）。
- ID 29：浏览器页面真实提交，结果用于报告 2.1.6 节“AI 家居顾问”截图。

```sql
-- ID 29：浏览器真实提交（截图所用记录）
INSERT INTO shen_ai_chat (shen_user_input, shen_llm_result, shen_create_at) VALUES
('{"shen_houseType":"一室一厅","shen_style":"原木风","shen_budget":"5000","shen_people":"独居","shen_question":"20平方米原木风客厅，希望增加收纳和自然光"}', '{"summary":"以原木色系为主，优先选择多功能收纳家具和透光材质，保持空间通透，预算内可搭配落地镜和藤编收纳。","tips":["选用带收纳功能的原木茶几，一物两用","增加落地镜或玻璃隔断，反射自然光","使用墙面搁板或置物架，垂直收纳节省空间"],"recommendGoods":[{"shen_goodsId":5,"shen_title":"简约原木茶几","shen_cover":"./images/photo/shen_goods_05.jpg","shen_price":899,"shen_reason":"原木多功能茶几，收纳与茶几一体"},{"shen_goodsId":12,"shen_title":"复古玻璃台灯","shen_cover":"./images/photo/shen_goods_12.jpg","shen_price":189,"shen_reason":"落地镜增大视觉空间，反射光线"},{"shen_goodsId":18,"shen_title":"整块实木砧板","shen_cover":"./images/photo/shen_goods_18.jpg","shen_price":79,"shen_reason":"藤编收纳篮，自然材质贴合风格"},{"shen_goodsId":21,"shen_title":"北欧陶瓷花盆组合","shen_cover":"./images/photo/shen_goods_21.jpg","shen_price":149,"shen_reason":"原木搁板，墙上收纳不占地"}]}', '2026-12-07 21:31:47');
```
