/**
 * 姓名：沈畅 | 学号：24001010931 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * AI 建议路由（挂载前缀：/api/ai）
 */
const express = require("express");
const shen_aiController = require("../shen_controllers/shen_ai_controller");

const shen_aiRouter = express.Router();

shen_aiRouter.post("/generate-suggest", shen_aiController.shen_generateSuggest);

module.exports = shen_aiRouter;
