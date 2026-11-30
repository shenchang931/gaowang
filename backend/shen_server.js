/**
 * 姓名：沈畅 | 学号：24001010931 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 素物家居 - 后端服务入口（Node.js + Express）
 * 端口：9931 ｜ 接口前缀：/api ｜ 托管目录：frontend/
 */
const path = require("path");
const express = require("express");
const cors = require("cors");

require("dotenv").config({ path: path.join(__dirname, ".env") });

const shen_apiRouter = require("./shen_routes/shen_api");

const shen_app = express();
const shen_port = Number(process.env.PORT) || 9931;

// 支持所有跨域访问
shen_app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);
shen_app.options("*", cors());

shen_app.use(express.json());
shen_app.use(express.urlencoded({ extended: true }));

// 请求日志
shen_app.use((shen_req, shen_res, shen_next) => {
  console.log(`[素物家居][请求] ${shen_req.method} ${shen_req.originalUrl}`);
  shen_next();
});

// 接口路由
shen_app.use("/api", shen_apiRouter);

// 托管前端静态资源
shen_app.use(express.static(path.join(__dirname, "..", "frontend")));

// 404 处理
shen_app.use((shen_req, shen_res) => {
  shen_res.status(404).json({ code: 404, msg: "接口或页面不存在", data: null });
});

// 统一错误处理
shen_app.use((shen_err, shen_req, shen_res, shen_next) => {
  console.error("[素物家居][错误]", shen_err);
  shen_res.status(500).json({ code: 500, msg: "服务器内部错误", data: null });
});

shen_app.listen(shen_port, () => {
  console.log(`[素物家居] 服务已启动：http://localhost:${shen_port}`);
});
