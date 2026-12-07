/**
 * 姓名：沈畅 | 学号：24001010931 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 通用数据格式化工具：分页参数、日期字符串、商品字段规整
 */

/**
 * 将日期对象/字符串格式化为 yyyy-MM-dd HH:mm:ss
 * @param {Date|string|null} shen_value 日期值
 * @returns {string}
 */
function shen_formatDateTime(shen_value) {
  if (!shen_value) return "";
  if (typeof shen_value === "string") return shen_value;

  const shen_date = new Date(shen_value);
  if (Number.isNaN(shen_date.getTime())) return "";

  const shen_pad = function (shen_num) {
    return String(shen_num).padStart(2, "0");
  };

  return (
    shen_date.getFullYear() +
    "-" +
    shen_pad(shen_date.getMonth() + 1) +
    "-" +
    shen_pad(shen_date.getDate()) +
    " " +
    shen_pad(shen_date.getHours()) +
    ":" +
    shen_pad(shen_date.getMinutes()) +
    ":" +
    shen_pad(shen_date.getSeconds())
  );
}

/**
 * 商品行数据规整：金额转 Number、日期转字符串、补齐分类名
 * @param {object} shen_row 数据库商品行
 * @returns {object|null}
 */
function shen_formatGoods(shen_row) {
  if (!shen_row) return null;
  return {
    shen_id: Number(shen_row.shen_id),
    shen_title: shen_row.shen_title || "",
    shen_cover: shen_row.shen_cover || "",
    shen_price: Number(shen_row.shen_price) || 0,
    shen_description: shen_row.shen_description || "",
    shen_category_id: Number(shen_row.shen_category_id),
    shen_category_name: shen_row.shen_category_name || "",
    shen_tags: shen_row.shen_tags || "",
    shen_material: shen_row.shen_material || "",
    shen_stock: Number(shen_row.shen_stock) || 0,
    shen_create_at: shen_formatDateTime(shen_row.shen_create_at)
  };
}

/**
 * 解析分页参数：page 默认 1，size 默认 8，上限 50
 * @param {object} shen_query 请求 query
 * @returns {{ page:number, size:number, offset:number }}
 */
function shen_parsePage(shen_query) {
  const shen_source = shen_query || {};
  let shen_page = parseInt(shen_source.page, 10);
  let shen_size = parseInt(shen_source.size, 10);

  if (!Number.isFinite(shen_page) || shen_page < 1) shen_page = 1;
  if (!Number.isFinite(shen_size) || shen_size < 1) shen_size = 8;
  if (shen_size > 50) shen_size = 50;

  return { page: shen_page, size: shen_size, offset: (shen_page - 1) * shen_size };
}

module.exports = { shen_formatDateTime, shen_formatGoods, shen_parsePage };
