/**
 * 姓名：沈畅 | 学号：24001010931 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 商品路由（挂载前缀：/api/goods）
 */
const express = require("express");
const shen_goodsController = require("../shen_controllers/shen_goods_controller");

const shen_goodsRouter = express.Router();

shen_goodsRouter.get("/list", shen_goodsController.shen_getGoodsList);
shen_goodsRouter.get("/detail", shen_goodsController.shen_getGoodsDetail);
shen_goodsRouter.get("/search", shen_goodsController.shen_searchGoods);
shen_goodsRouter.get("/similar", shen_goodsController.shen_getSimilarGoods);

module.exports = shen_goodsRouter;
