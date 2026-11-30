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
