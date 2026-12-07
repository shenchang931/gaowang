/**
 * 姓名：沈畅 | 学号：24001010931 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 商品相似度算法
 * 分类相同（0.4）+ 标签 Jaccard（0.35）+ 价格接近度（0.15）+ 材质相同（0.1）
 */

/**
 * 将逗号分隔的标签字符串拆成数组
 * @param {string} shen_tags 标签字符串，如 "原木风,收纳,客厅"
 * @returns {string[]}
 */
function shen_splitTags(shen_tags) {
  return String(shen_tags || "")
    .split(/[,，、;；|/\s]+/)
    .map(function (shen_item) {
      return shen_item.trim();
    })
    .filter(Boolean);
}

/**
 * 计算两个标签集合的 Jaccard 相似度
 * @param {string} shen_a 标签字符串 A
 * @param {string} shen_b 标签字符串 B
 * @returns {number} 0~1
 */
function shen_jaccard(shen_a, shen_b) {
  const shen_setA = new Set(shen_splitTags(shen_a));
  const shen_setB = new Set(shen_splitTags(shen_b));
  if (shen_setA.size === 0 || shen_setB.size === 0) return 0;

  let shen_intersection = 0;
  shen_setA.forEach(function (shen_tag) {
    if (shen_setB.has(shen_tag)) shen_intersection += 1;
  });

  const shen_union = shen_setA.size + shen_setB.size - shen_intersection;
  return shen_union > 0 ? shen_intersection / shen_union : 0;
}

/**
 * 计算价格接近度：1 - |a-b| / max(a,b)；差值超过较便宜一方价格的 100% 记 0
 * @param {number} shen_a 价格 A
 * @param {number} shen_b 价格 B
 * @returns {number} 0~1
 */
function shen_priceScore(shen_a, shen_b) {
  const shen_priceA = Number(shen_a) || 0;
  const shen_priceB = Number(shen_b) || 0;
  const shen_max = Math.max(shen_priceA, shen_priceB);
  const shen_min = Math.min(shen_priceA, shen_priceB);
  const shen_diff = Math.abs(shen_priceA - shen_priceB);

  if (shen_max <= 0) return 0;
  if (shen_min > 0 && shen_diff / shen_min > 1) return 0;
  return 1 - shen_diff / shen_max;
}

/**
 * 计算与当前商品最相似的商品（排除自身，按得分降序取前 5）
 * @param {object} shen_currentGoods 当前商品（需含 shen_id/shen_category_id/shen_tags/shen_price/shen_material）
 * @param {object[]} shen_allGoods 候选商品数组
 * @returns {object[]} 带 shen_score 的商品数组，最多 5 条
 */
function shen_calcSimilarGoods(shen_currentGoods, shen_allGoods) {
  if (!shen_currentGoods || !Array.isArray(shen_allGoods)) return [];

  const shen_currentId = Number(shen_currentGoods.shen_id);
  const shen_currentMaterial = String(shen_currentGoods.shen_material || "").trim();

  return shen_allGoods
    .filter(function (shen_goods) {
      return Number(shen_goods.shen_id) !== shen_currentId;
    })
    .map(function (shen_goods) {
      const shen_categoryScore =
        Number(shen_goods.shen_category_id) === Number(shen_currentGoods.shen_category_id) ? 1 : 0;
      const shen_tagScore = shen_jaccard(shen_currentGoods.shen_tags, shen_goods.shen_tags);
      const shen_price = shen_priceScore(shen_currentGoods.shen_price, shen_goods.shen_price);
      const shen_goodsMaterial = String(shen_goods.shen_material || "").trim();
      const shen_materialScore =
        shen_currentMaterial && shen_goodsMaterial && shen_currentMaterial === shen_goodsMaterial ? 1 : 0;

      const shen_score =
        shen_categoryScore * 0.4 + shen_tagScore * 0.35 + shen_price * 0.15 + shen_materialScore * 0.1;

      return Object.assign({}, shen_goods, { shen_score: Math.round(shen_score * 10000) / 10000 });
    })
    .sort(function (shen_a, shen_b) {
      return shen_b.shen_score - shen_a.shen_score;
    })
    .slice(0, 5);
}

module.exports = { shen_calcSimilarGoods, shen_splitTags, shen_jaccard, shen_priceScore };
