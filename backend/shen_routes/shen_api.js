/**
 * 姓名：沈畅 | 学号：24001010931 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * /api 路由入口：聚合各业务路由
 */
const express = require("express");
const shen_healthController = require("../shen_controllers/shen_health_controller");
const shen_databaseController = require("../shen_controllers/shen_database_controller");
const shen_categoryRouter = require("./shen_category");
const shen_goodsRouter = require("./shen_goods");
const shen_userRouter = require("./shen_user");
const shen_aiRouter = require("./shen_ai");
const shen_adminRouter = require("./shen_admin");

const shen_apiRouter = express.Router();

// 基础接口（保持不变）
shen_apiRouter.get("/shen_health", shen_healthController.shen_getHealth);
shen_apiRouter.post("/shen_database_test", shen_databaseController.shen_testDatabase);

// 业务接口
shen_apiRouter.use("/category", shen_categoryRouter);
shen_apiRouter.use("/goods", shen_goodsRouter);
shen_apiRouter.use("/user", shen_userRouter);
shen_apiRouter.use("/ai", shen_aiRouter);
shen_apiRouter.use("/admin", shen_adminRouter);

module.exports = shen_apiRouter;
