/**
 * 姓名：沈畅 | 学号：24001010931 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 用户路由（挂载前缀：/api/user）
 */
const express = require("express");
const shen_userController = require("../shen_controllers/shen_user_controller");
const { shen_auth } = require("../shen_middlewares/shen_auth");

const shen_userRouter = express.Router();

shen_userRouter.post("/register", shen_userController.shen_register);
shen_userRouter.post("/login", shen_userController.shen_login);
shen_userRouter.get("/info", shen_auth, shen_userController.shen_getUserInfo);

module.exports = shen_userRouter;
