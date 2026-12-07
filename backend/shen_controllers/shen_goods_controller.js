/**
 * 姓名：沈畅 | 学号：24001010931 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 商品控制器（前台：列表 / 详情 / 搜索 / 相似商品）
 */
const { shen_pool } = require("../shen_config/shen_mysql");
const { shen_formatGoods, shen_parsePage } = require("../shen_utils/shen_format");
const { shen_calcSimilarGoods } = require("../shen_utils/shen_similar");

// 商品查询公共 SELECT（带分类名称）
const SHEN_GOODS_SELECT =
  "SELECT g.*, c.shen_name AS shen_category_name " +
  "FROM shen_goods g LEFT JOIN shen_category c ON g.shen_category_id = c.shen_id";

/**
 * 分页查询商品
 * GET /api/goods/list?page=1&size=8&categoryId=
 */
async function shen_getGoodsList(shen_req, shen_res) {
  try {
    const shen_pageInfo = shen_parsePage(shen_req.query);
    const shen_where = [];
    const shen_params = [];

    if (shen_req.query.categoryId !== undefined && String(shen_req.query.categoryId).trim() !== "") {
      const shen_categoryId = parseInt(shen_req.query.categoryId, 10);
      if (!Number.isFinite(shen_categoryId) || shen_categoryId < 1) {
        return shen_res.json({ code: 400, msg: "分类参数错误", data: null });
      }
      shen_where.push("g.shen_category_id = ?");
      shen_params.push(shen_categoryId);
    }

    const shen_whereSql = shen_where.length ? " WHERE " + shen_where.join(" AND ") : "";

    const [shen_countRows] = await shen_pool.query(
      "SELECT COUNT(*) AS shen_total FROM shen_goods g" + shen_whereSql,
      shen_params
    );
    const shen_total = Number(shen_countRows[0].shen_total) || 0;

    const [shen_rows] = await shen_pool.query(
      SHEN_GOODS_SELECT + shen_whereSql + " ORDER BY g.shen_id ASC LIMIT ? OFFSET ?",
      shen_params.concat([shen_pageInfo.size, shen_pageInfo.offset])
    );

    shen_res.json({
      code: 0,
      msg: "获取商品列表成功",
      data: {
        shen_total: shen_total,
        shen_page: shen_pageInfo.page,
        shen_size: shen_pageInfo.size,
        shen_list: shen_rows.map(shen_formatGoods)
      }
    });
  } catch (shen_err) {
    console.error("[素物家居][商品] 列表查询失败：", shen_err.message);
    shen_res.json({ code: 500, msg: "服务器内部错误", data: null });
  }
}

/**
 * 商品详情
 * GET /api/goods/detail?id=3
 */
async function shen_getGoodsDetail(shen_req, shen_res) {
  try {
    const shen_id = parseInt(shen_req.query.id, 10);
    if (!Number.isFinite(shen_id) || shen_id < 1) {
      return shen_res.json({ code: 400, msg: "商品参数错误", data: null });
    }

    const [shen_rows] = await shen_pool.query(SHEN_GOODS_SELECT + " WHERE g.shen_id = ? LIMIT 1", [shen_id]);
    if (!shen_rows.length) {
      return shen_res.json({ code: 404, msg: "商品不存在", data: null });
    }

    shen_res.json({ code: 0, msg: "获取商品详情成功", data: shen_formatGoods(shen_rows[0]) });
  } catch (shen_err) {
    console.error("[素物家居][商品] 详情查询失败：", shen_err.message);
    shen_res.json({ code: 500, msg: "服务器内部错误", data: null });
  }
}

/**
 * 商品搜索：按标题 / 描述 / 标签模糊匹配
 * GET /api/goods/search?kw=收纳&page=1&size=8
 */
async function shen_searchGoods(shen_req, shen_res) {
  try {
    const shen_kw = String(shen_req.query.kw || "").trim();
    if (!shen_kw) {
      return shen_res.json({ code: 400, msg: "请输入搜索关键词", data: null });
    }

    const shen_pageInfo = shen_parsePage(shen_req.query);
    const shen_like = "%" + shen_kw + "%";
    const shen_whereSql = " WHERE (g.shen_title LIKE ? OR g.shen_description LIKE ? OR g.shen_tags LIKE ?)";
    const shen_params = [shen_like, shen_like, shen_like];

    const [shen_countRows] = await shen_pool.query(
      "SELECT COUNT(*) AS shen_total FROM shen_goods g" + shen_whereSql,
      shen_params
    );
    const shen_total = Number(shen_countRows[0].shen_total) || 0;

    const [shen_rows] = await shen_pool.query(
      SHEN_GOODS_SELECT + shen_whereSql + " ORDER BY g.shen_id ASC LIMIT ? OFFSET ?",
      shen_params.concat([shen_pageInfo.size, shen_pageInfo.offset])
    );

    shen_res.json({
      code: 0,
      msg: "搜索成功",
      data: {
        shen_total: shen_total,
        shen_page: shen_pageInfo.page,
        shen_size: shen_pageInfo.size,
        shen_list: shen_rows.map(shen_formatGoods)
      }
    });
  } catch (shen_err) {
    console.error("[素物家居][商品] 搜索失败：", shen_err.message);
    shen_res.json({ code: 500, msg: "服务器内部错误", data: null });
  }
}

/**
 * 相似商品推荐（基于分类 / 标签 / 价格 / 材质）
 * GET /api/goods/similar?id=3
 */
async function shen_getSimilarGoods(shen_req, shen_res) {
  try {
    const shen_id = parseInt(shen_req.query.id, 10);
    if (!Number.isFinite(shen_id) || shen_id < 1) {
      return shen_res.json({ code: 400, msg: "商品参数错误", data: null });
    }

    const [shen_currentRows] = await shen_pool.query(SHEN_GOODS_SELECT + " WHERE g.shen_id = ? LIMIT 1", [shen_id]);
    if (!shen_currentRows.length) {
      return shen_res.json({ code: 404, msg: "商品不存在", data: null });
    }

    const [shen_allRows] = await shen_pool.query(SHEN_GOODS_SELECT + " ORDER BY g.shen_id ASC");
    const shen_currentGoods = shen_formatGoods(shen_currentRows[0]);
    const shen_allGoods = shen_allRows.map(shen_formatGoods);

    const shen_result = shen_calcSimilarGoods(shen_currentGoods, shen_allGoods);
    shen_res.json({ code: 0, msg: "获取相似商品成功", data: shen_result });
  } catch (shen_err) {
    console.error("[素物家居][商品] 相似商品计算失败：", shen_err.message);
    shen_res.json({ code: 500, msg: "服务器内部错误", data: null });
  }
}

module.exports = { shen_getGoodsList, shen_getGoodsDetail, shen_searchGoods, shen_getSimilarGoods };
