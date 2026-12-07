/**
 * 姓名：沈畅 | 学号：24001010931 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 后台管理路由（挂载前缀：/api/admin），全部需要管理员 Token
 */
const express = require("express");
const shen_adminController = require("../shen_controllers/shen_admin_controller");
const { shen_adminAuth } = require("../shen_middlewares/shen_auth");

const shen_adminRouter = express.Router();

// 所有管理接口统一鉴权
shen_adminRouter.use(shen_adminAuth);

// 商品管理
shen_adminRouter.get("/goods/list", shen_adminController.shen_adminGoodsList);
shen_adminRouter.post("/goods/add", shen_adminController.shen_adminGoodsAdd);
shen_adminRouter.put("/goods/:id", shen_adminController.shen_adminGoodsUpdate);
shen_adminRouter.delete("/goods/:id", shen_adminController.shen_adminGoodsDelete);

// 分类管理
shen_adminRouter.get("/category/list", shen_adminController.shen_adminCategoryList);
shen_adminRouter.post("/category/add", shen_adminController.shen_adminCategoryAdd);
shen_adminRouter.put("/category/:id", shen_adminController.shen_adminCategoryUpdate);
shen_adminRouter.delete("/category/:id", shen_adminController.shen_adminCategoryDelete);

// 用户管理
shen_adminRouter.get("/user/list", shen_adminController.shen_adminUserList);
shen_adminRouter.post("/user/add", shen_adminController.shen_adminUserAdd);
shen_adminRouter.put("/user/:id", shen_adminController.shen_adminUserUpdate);
shen_adminRouter.delete("/user/:id", shen_adminController.shen_adminUserDelete);

// 仪表盘统计
shen_adminRouter.get("/stat/dashboard", shen_adminController.shen_adminDashboard);

module.exports = shen_adminRouter;
