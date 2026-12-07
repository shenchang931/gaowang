/**
 * 姓名：沈畅 | 学号：24001010931 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 商品分类控制器（前台）
 */
const { shen_pool } = require("../shen_config/shen_mysql");

/**
 * 分类列表
 * GET /api/category/list
 * 返回：按 shen_sort 升序的分类数组
 */
async function shen_getCategoryList(shen_req, shen_res) {
  try {
    const [shen_rows] = await shen_pool.query(
      "SELECT shen_id, shen_name, shen_sort FROM shen_category ORDER BY shen_sort ASC, shen_id ASC"
    );

    const shen_list = shen_rows.map(function (shen_item) {
      return {
        shen_id: Number(shen_item.shen_id),
        shen_name: shen_item.shen_name,
        shen_sort: Number(shen_item.shen_sort) || 0
      };
    });

    shen_res.json({ code: 0, msg: "获取分类成功", data: shen_list });
  } catch (shen_err) {
    console.error("[素物家居][分类] 查询失败：", shen_err.message);
    shen_res.json({ code: 500, msg: "服务器内部错误", data: null });
  }
}

module.exports = { shen_getCategoryList };
