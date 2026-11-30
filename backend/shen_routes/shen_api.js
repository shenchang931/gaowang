/**
 * 姓名：沈畅 | 学号：24001010931 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * /api 路由入口
 */
const express = require("express");
const shen_healthController = require("../shen_controllers/shen_health_controller");

const shen_apiRouter = express.Router();

shen_apiRouter.get("/shen_health", shen_healthController.shen_getHealth);

module.exports = shen_apiRouter;
