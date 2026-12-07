<!--
姓名：沈畅 | 学号：24001010931 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
-->

# 接口记录（shen_interface.md）

> 记录规则：每次创建或修改接口后追加一条，格式：接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间

---

## 接口 1

- 接口路径：`/api/shen_health`
- HTTP 方法：`GET`
- 请求参数：无

  示例：`GET http://localhost:9931/api/shen_health`

- 响应格式：

```json
{
  "code": 0,
  "msg": "服务运行正常",
  "data": {
    "shen_projectName": "素物家居",
    "shen_studentId": "24001010931",
    "shen_owner": "沈畅",
    "shen_port": 9931,
    "shen_databaseConnected": true,
    "shen_serverTime": "2026-11-30 10:00:00"
  }
}
```

- 修改时间：2026-11-30

---

## 接口 2

- 接口路径：`/api/shen_database_test`
- HTTP 方法：`POST`
- 请求参数（JSON）：

```json
{
  "shen_user": "root",
  "shen_password": "123456"
}
```

- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "数据库连接成功",
  "data": {
    "shen_user": "root",
    "shen_host": "localhost",
    "shen_port": 3306,
    "shen_version": "8.0.46"
  }
}
```

- 响应格式（失败）：

```json
{
  "code": 1,
  "msg": "数据库连接失败：用户名或密码错误",
  "data": {
    "shen_errorCode": "ER_ACCESS_DENIED_ERROR"
  }
}
```

- 修改时间：2026-11-30

---

> 以下为「家居好物」业务接口（2026-12-07 新增）。统一响应格式 `{ code, msg, data }`，code=0 成功，400 参数错误，401 未登录/无权限，404 资源不存在，1 业务失败，500 服务器错误。

## 接口 3

- 接口路径：`/api/category/list`
- HTTP 方法：`GET`
- 请求参数：无

  示例：`GET http://localhost:9931/api/category/list`

- 响应格式：

```json
{
  "code": 0,
  "msg": "获取分类成功",
  "data": [
    { "shen_id": 1, "shen_name": "收纳用品", "shen_sort": 1 },
    { "shen_id": 8, "shen_name": "智能家居", "shen_sort": 8 }
  ]
}
```

- 修改时间：2026-12-07

---

## 接口 4

- 接口路径：`/api/goods/list`
- HTTP 方法：`GET`
- 请求参数（query）：

| 参数 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- |
| page | 否 | 页码，默认 1 | 1 |
| size | 否 | 每页条数，默认 8，上限 50 | 8 |
| categoryId | 否 | 分类 id，不传则查询全部 | 1 |

  示例：`GET http://localhost:9931/api/goods/list?page=1&size=8&categoryId=1`

- 响应格式：

```json
{
  "code": 0,
  "msg": "获取商品列表成功",
  "data": {
    "shen_total": 3,
    "shen_page": 1,
    "shen_size": 8,
    "shen_list": [
      {
        "shen_id": 1,
        "shen_title": "北欧原木风多层收纳架",
        "shen_cover": "./images/goods/shen_goods_01.svg",
        "shen_price": 269,
        "shen_description": "选用北美进口橡胶木打造，三层开放式设计搭配弧形边角。",
        "shen_category_id": 1,
        "shen_category_name": "收纳用品",
        "shen_tags": "原木风,收纳,客厅,小户型",
        "shen_material": "实木",
        "shen_stock": 120,
        "shen_create_at": "2026-11-20 09:10:00"
      }
    ]
  }
}
```

- 修改时间：2026-12-07

---

## 接口 5

- 接口路径：`/api/goods/detail`
- HTTP 方法：`GET`
- 请求参数（query）：`id` 必填，商品 id

  示例：`GET http://localhost:9931/api/goods/detail?id=3`

- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "获取商品详情成功",
  "data": {
    "shen_id": 3,
    "shen_title": "透明抽屉式衣柜收纳箱",
    "shen_cover": "./images/goods/shen_goods_03.svg",
    "shen_price": 89,
    "shen_description": "高透亚克力抽屉式收纳箱，抽拉顺滑不夹手。",
    "shen_category_id": 1,
    "shen_category_name": "收纳用品",
    "shen_tags": "亚克力,衣柜收纳,防尘,小户型",
    "shen_material": "塑料",
    "shen_stock": 300,
    "shen_create_at": "2026-11-20 09:30:00"
  }
}
```

- 响应格式（不存在）：

```json
{ "code": 404, "msg": "商品不存在", "data": null }
```

- 修改时间：2026-12-07

---

## 接口 6

- 接口路径：`/api/goods/search`
- HTTP 方法：`GET`
- 请求参数（query）：

| 参数 | 必填 | 说明 | 示例 |
| --- | --- | --- | --- |
| kw | 是 | 关键词，匹配标题/描述/标签 | 收纳 |
| page | 否 | 页码，默认 1 | 1 |
| size | 否 | 每页条数，默认 8，上限 50 | 8 |

  示例：`GET http://localhost:9931/api/goods/search?kw=收纳&page=1&size=8`

- 响应格式：与接口 4 相同（data 为 `{ shen_total, shen_page, shen_size, shen_list }`）；kw 为空时返回 `{"code":400,"msg":"请输入搜索关键词","data":null}`。

- 修改时间：2026-12-07

---

## 接口 7

- 接口路径：`/api/goods/similar`
- HTTP 方法：`GET`
- 请求参数（query）：`id` 必填，当前商品 id

  示例：`GET http://localhost:9931/api/goods/similar?id=3`

- 响应格式：data 为相似商品数组（最多 5 条），每条商品额外含 `shen_score`（保留 4 位小数）

```json
{
  "code": 0,
  "msg": "获取相似商品成功",
  "data": [
    {
      "shen_id": 2,
      "shen_title": "日式藤编收纳筐三件套",
      "shen_price": 129,
      "shen_category_id": 1,
      "shen_category_name": "收纳用品",
      "shen_tags": "藤编,收纳,日式,衣柜",
      "shen_material": "藤编",
      "shen_stock": 200,
      "shen_create_at": "2026-11-20 09:20:00",
      "shen_score": 0.5035
    }
  ]
}
```

- 算法：分类相同 0.4 + 标签 Jaccard 0.35 + 价格接近度 0.15 + 材质相同 0.1；排除自身，按分数降序取前 5。

- 修改时间：2026-12-07

---

## 接口 8

- 接口路径：`/api/user/register`
- HTTP 方法：`POST`
- 请求参数（JSON）：

```json
{
  "shen_username": "shen_test_user",
  "shen_password": "123456",
  "shen_email": "shen_test_user@suwu.com"
}
```

- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "注册成功",
  "data": { "shen_id": 21, "shen_username": "shen_test_user" }
}
```

- 响应格式（用户名重复）：`{ "code": 1, "msg": "用户名已存在", "data": null }`
- 响应格式（参数错误）：`{ "code": 400, "msg": "邮箱格式不正确", "data": null }`

- 说明：密码使用 MD5 存储，用户名为唯一键。

- 修改时间：2026-12-07

---

## 接口 9

- 接口路径：`/api/user/login`
- HTTP 方法：`POST`
- 请求参数（JSON）：

```json
{
  "shen_username": "admin",
  "shen_password": "123456"
}
```

- 响应格式（成功）：

```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "shen_token": "eyJ4IjoxLCJ1IjoiYWRtaW4iLCJyIjoiYWRtaW4iLCJ0IjoxNzk2NjA0NTY1MjIxfQ.ugM9Dpr2DUHOr8OhlgtDiccqrkSefUX8Uz1BwaSa7tU",
    "shen_user": {
      "shen_id": 1,
      "shen_username": "admin",
      "shen_email": "admin@suwu.com",
      "shen_role": "admin"
    }
  }
}
```

- 响应格式（失败）：`{ "code": 1, "msg": "用户名或密码错误", "data": null }`

- 说明：Token 格式为 `base64url(JSON{x:用户id,u:用户名,r:角色,t:时间戳}).HMAC-SHA256签名`，有效期 7 天，需放在请求头 `Authorization: Bearer <token>`。

- 修改时间：2026-12-07

---

## 接口 10

- 接口路径：`/api/user/info`
- HTTP 方法：`GET`
- 请求参数：请求头 `Authorization: Bearer <token>`

  示例：`GET http://localhost:9931/api/user/info`，Header：`Authorization: Bearer eyJ4IjoxLCJ1IjoiYWRtaW4i...`

- 响应格式（成功，不含密码）：

```json
{
  "code": 0,
  "msg": "获取用户信息成功",
  "data": {
    "shen_id": 1,
    "shen_username": "admin",
    "shen_email": "admin@suwu.com",
    "shen_role": "admin",
    "shen_create_at": "2026-11-01 08:00:00"
  }
}
```

- 响应格式（未登录）：`{ "code": 401, "msg": "未登录或登录已过期，请先登录", "data": null }`

- 修改时间：2026-12-07

---

## 接口 11

- 接口路径：`/api/ai/generate-suggest`
- HTTP 方法：`POST`
- 请求参数（JSON）：

```json
{
  "shen_houseType": "两室一厅",
  "shen_style": "北欧风",
  "shen_budget": "3000-5000",
  "shen_people": "2",
  "shen_question": "客厅需要收纳和茶几，怎么搭配比较好看？"
}
```

- 响应格式（AI 调用成功）：

```json
{
  "code": 0,
  "msg": "AI 推荐成功",
  "data": {
    "shen_summary": "北欧风客厅以简约、自然为主，建议选用多功能收纳家具搭配轻盈茶几。",
    "shen_tips": [
      "选择带储物功能的茶几，兼顾收纳与美观。",
      "利用墙面或角落安装置物架，扩展收纳空间。",
      "搭配同色调收纳篮，统一风格。"
    ],
    "shen_recommendGoods": [
      {
        "shen_goodsId": 1,
        "shen_title": "北欧原木风多层收纳架",
        "shen_cover": "./images/goods/shen_goods_01.svg",
        "shen_price": 269,
        "shen_reason": "北欧原木风，收纳与展示兼顾"
      }
    ],
    "shen_fallback": false
  }
}
```

- 响应格式（AI 失败时兜底）：`code` 仍为 0，`msg` 为「AI 服务暂不可用，已为你智能推荐」，`shen_fallback` 为 `true`，推荐商品由相似度算法生成。

- 说明：后端调用硅基流动 `https://api.siliconflow.cn/v1/chat/completions`（model：`deepseek-ai/DeepSeek-V4-Flash`，超时 30 秒）；每次请求都会写入 `shen_ai_chat`，失败时`shen_llm_result` 记录 `{"error":"..."}`。

- 修改时间：2026-12-07

---

## 接口 12 ～ 23（后台管理，均需管理员 Token）

公共请求头：`Authorization: Bearer <admin token>`；未登录或非管理员统一返回 `{ "code": 401, "msg": "未登录或登录已过期，请先登录 / 无管理员权限", "data": null }`。

### 接口 12

- 接口路径：`/api/admin/goods/list`
- HTTP 方法：`GET`
- 请求参数（query）：`page`（默认 1）、`size`（默认 8，上限 50）、`kw`（可选，匹配标题/标签/描述）

  示例：`GET http://localhost:9931/api/admin/goods/list?page=1&size=5&kw=收纳`

- 响应格式：同接口 4，按 `shen_id` 倒序，商品含 `shen_category_name`。

- 修改时间：2026-12-07

### 接口 13

- 接口路径：`/api/admin/goods/add`
- HTTP 方法：`POST`
- 请求参数（JSON）：

```json
{
  "shen_title": "沈畅测试收纳盒",
  "shen_cover": "images/test.jpg",
  "shen_price": 99.9,
  "shen_description": "这是接口测试商品",
  "shen_category_id": 1,
  "shen_tags": "测试,收纳",
  "shen_material": "塑料",
  "shen_stock": 10
}
```

- 响应格式：`{ "code": 0, "msg": "新增商品成功", "data": { "shen_id": 25 } }`

- 修改时间：2026-12-07

### 接口 14

- 接口路径：`/api/admin/goods/:id`
- HTTP 方法：`PUT`
- 请求参数（JSON，字段均可选，仅更新传入字段）：

```json
{ "shen_price": 88.8, "shen_stock": 20 }
```

- 响应格式：`{ "code": 0, "msg": "修改商品成功", "data": { "shen_id": 25 } }`；商品不存在返回 `{ "code": 1, "msg": "商品不存在", "data": null }`。

- 修改时间：2026-12-07

### 接口 15

- 接口路径：`/api/admin/goods/:id`
- HTTP 方法：`DELETE`
- 请求参数：路径参数 `id`

  示例：`DELETE http://localhost:9931/api/admin/goods/25`

- 响应格式：`{ "code": 0, "msg": "删除商品成功", "data": { "shen_id": 25 } }`

- 修改时间：2026-12-07

### 接口 16

- 接口路径：`/api/admin/category/list`
- HTTP 方法：`GET`
- 请求参数（query）：`page`、`size`、`kw`（可选，匹配分类名）

  示例：`GET http://localhost:9931/api/admin/category/list?page=1&size=8&kw=收纳`

- 响应格式：

```json
{
  "code": 0,
  "msg": "获取分类列表成功",
  "data": {
    "shen_total": 8,
    "shen_page": 1,
    "shen_size": 8,
    "shen_list": [{ "shen_id": 1, "shen_name": "收纳用品", "shen_sort": 1 }]
  }
}
```

- 修改时间：2026-12-07

### 接口 17

- 接口路径：`/api/admin/category/add`
- HTTP 方法：`POST`
- 请求参数（JSON）：`{ "shen_name": "沈畅测试分类", "shen_sort": 99 }`
- 响应格式：`{ "code": 0, "msg": "新增分类成功", "data": { "shen_id": 9 } }`；重名返回 `{ "code": 1, "msg": "分类名称已存在", "data": null }`
- 修改时间：2026-12-07

### 接口 18

- 接口路径：`/api/admin/category/:id`
- HTTP 方法：`PUT`
- 请求参数（JSON）：`{ "shen_name": "沈畅测试分类2", "shen_sort": 98 }`
- 响应格式：`{ "code": 0, "msg": "修改分类成功", "data": { "shen_id": 9 } }`
- 修改时间：2026-12-07

### 接口 19

- 接口路径：`/api/admin/category/:id`
- HTTP 方法：`DELETE`
- 请求参数：路径参数 `id`
- 响应格式：`{ "code": 0, "msg": "删除分类成功", "data": { "shen_id": 9 } }`；分类下有商品时返回 `{ "code": 1, "msg": "该分类下存在商品，无法删除", "data": null }`
- 修改时间：2026-12-07

### 接口 20

- 接口路径：`/api/admin/user/list`
- HTTP 方法：`GET`
- 请求参数（query）：`page`、`size`、`kw`（可选，匹配用户名/邮箱）

  示例：`GET http://localhost:9931/api/admin/user/list?page=1&size=5&kw=admin`

- 响应格式（不含密码）：

```json
{
  "code": 0,
  "msg": "获取用户列表成功",
  "data": {
    "shen_total": 20,
    "shen_page": 1,
    "shen_size": 5,
    "shen_list": [
      {
        "shen_id": 1,
        "shen_username": "admin",
        "shen_email": "admin@suwu.com",
        "shen_role": "admin",
        "shen_create_at": "2026-11-01 08:00:00"
      }
    ]
  }
}
```

- 修改时间：2026-12-07

### 接口 21

- 接口路径：`/api/admin/user/add`
- HTTP 方法：`POST`
- 请求参数（JSON）：

```json
{
  "shen_username": "shen_test_admin_user",
  "shen_password": "123456",
  "shen_email": "shen_test_admin_user@suwu.com",
  "shen_role": "user"
}
```

- 响应格式：`{ "code": 0, "msg": "新增用户成功", "data": { "shen_id": 22 } }`
- 修改时间：2026-12-07

### 接口 22

- 接口路径：`/api/admin/user/:id`
- HTTP 方法：`PUT`
- 请求参数（JSON，字段均可选；password 非空时重新 MD5）：

```json
{ "shen_password": "654321", "shen_role": "admin" }
```

- 响应格式：`{ "code": 0, "msg": "修改用户成功", "data": { "shen_id": 22 } }`；不允许降级 id=1 管理员：`{ "code": 1, "msg": "不允许降级超级管理员", "data": null }`
- 修改时间：2026-12-07

### 接口 23

- 接口路径：`/api/admin/user/:id`
- HTTP 方法：`DELETE`
- 请求参数：路径参数 `id`
- 响应格式：`{ "code": 0, "msg": "删除用户成功", "data": { "shen_id": 22 } }`；删除 id=1：`{ "code": 1, "msg": "不允许删除超级管理员", "data": null }`
- 修改时间：2026-12-07

---

## 接口 24

- 接口路径：`/api/admin/stat/dashboard`
- HTTP 方法：`GET`
- 请求参数：无需参数（需管理员 Token）

  示例：`GET http://localhost:9931/api/admin/stat/dashboard`

- 响应格式：

```json
{
  "code": 0,
  "msg": "获取统计数据成功",
  "data": {
    "shen_goodsCount": 24,
    "shen_userCount": 20,
    "shen_chatCount": 20,
    "shen_categoryCount": 8,
    "shen_categoryStat": [
      { "shen_name": "收纳用品", "shen_value": 3 },
      { "shen_name": "客厅家具", "shen_value": 3 }
    ],
    "shen_chatTrend": [
      { "shen_date": "12-01", "shen_count": 3 },
      { "shen_date": "12-07", "shen_count": 4 }
    ]
  }
}
```

- 说明：`shen_chatTrend` 固定返回近 7 天（含今天），无数据的日期补 0。

- 修改时间：2026-12-07

---

## 接口 12 更新（2026-12-07）

- 接口路径：`/api/admin/goods/list`
- HTTP 方法：`GET`
- 请求参数（query）：`page`（示例：1）、`size`（示例：8）、`kw`（可选，示例：收纳）

  示例：`GET http://localhost:9931/api/admin/goods/list?page=1&size=8&kw=`

- 响应格式：

```json
{
  "code": 0,
  "msg": "获取商品列表成功",
  "data": {
    "shen_total": 24,
    "shen_page": 1,
    "shen_size": 8,
    "shen_list": [
      { "shen_id": 1, "shen_title": "示例商品", "shen_category_name": "收纳用品" }
    ]
  }
}
```

- 修改说明：商品列表由按 `shen_id` 倒序调整为正序；管理端首列使用 `(page - 1) * size + 行索引 + 1` 生成连续序号，新增、删除及翻页后重新计算。
- 修改时间：2026-12-07
