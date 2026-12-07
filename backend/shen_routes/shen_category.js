/**
 * 姓名：沈畅 | 学号：24001010931 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 分类路由（挂载前缀：/api/category）
 */
const express = require("express");
const shen_categoryController = require("../shen_controllers/shen_category_controller");

const shen_categoryRouter = express.Router();

shen_categoryRouter.get("/list", shen_categoryController.shen_getCategoryList);

module.exports = shen_categoryRouter;
