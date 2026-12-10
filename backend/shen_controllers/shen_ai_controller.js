/**
 * 姓名：沈畅 | 学号：24001010931 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * AI 家居搭配建议控制器：调用硅基流动 DeepSeek 接口，失败时用相似度算法兜底
 */
const { shen_pool } = require("../shen_config/shen_mysql");
const { shen_formatGoods } = require("../shen_utils/shen_format");
const { shen_calcSimilarGoods } = require("../shen_utils/shen_similar");

const SHEN_AI_API_URL = "https://api.siliconflow.cn/v1/chat/completions";
const SHEN_AI_MODEL = "deepseek-ai/DeepSeek-V4-Flash";
const SHEN_AI_TIMEOUT = 30000;

/**
 * 截断文本（按字符数，兼容中文）
 * @param {string} shen_text 原文本
 * @param {number} shen_max 最大字符数
 * @returns {string}
 */
function shen_limitText(shen_text, shen_max) {
  return Array.from(String(shen_text || "")).slice(0, shen_max).join("");
}

/**
 * 从预算字符串中解析金额，如 "3000"、"3000-5000"、"1万" → 数值
 * @param {string|number} shen_budget 预算
 * @returns {number}
 */
function shen_parseBudget(shen_budget) {
  const shen_text = String(shen_budget || "");
  const shen_numbers = [];
  const shen_reg = /(\d+(?:\.\d+)?)\s*(万)?/g;
  let shen_match = shen_reg.exec(shen_text);
  while (shen_match) {
    let shen_value = parseFloat(shen_match[1]);
    if (shen_match[2] === "万") shen_value *= 10000;
    if (Number.isFinite(shen_value)) shen_numbers.push(shen_value);
    shen_match = shen_reg.exec(shen_text);
  }
  if (!shen_numbers.length) return 0;
  const shen_sum = shen_numbers.reduce(function (shen_acc, shen_cur) {
    return shen_acc + shen_cur;
  }, 0);
  return Math.round(shen_sum / shen_numbers.length);
}

/**
 * 调用硅基流动 Chat Completions 接口
 * @param {object[]} shen_messages 消息数组
 * @returns {Promise<string>} 模型返回的文本内容
 */
async function shen_callSiliconFlow(shen_messages) {
  const shen_apiKey = process.env.SILICONFLOW_API_KEY || "";
  if (!shen_apiKey) {
    throw new Error("未配置 SILICONFLOW_API_KEY");
  }

  const shen_controller = new AbortController();
  const shen_timer = setTimeout(function () {
    shen_controller.abort();
  }, SHEN_AI_TIMEOUT);

  try {
    const shen_response = await fetch(SHEN_AI_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + shen_apiKey
      },
      body: JSON.stringify({
        model: SHEN_AI_MODEL,
        messages: shen_messages,
        temperature: 0.7,
        max_tokens: 800,
        stream: false
      }),
      signal: shen_controller.signal
    });

    if (!shen_response.ok) {
      throw new Error("硅基流动接口返回状态码 " + shen_response.status);
    }

    const shen_json = await shen_response.json();
    const shen_content =
      shen_json && shen_json.choices && shen_json.choices[0] && shen_json.choices[0].message
        ? shen_json.choices[0].message.content
        : "";

    return typeof shen_content === "string" ? shen_content : JSON.stringify(shen_content || "");
  } finally {
    clearTimeout(shen_timer);
  }
}

/**
 * 解析模型返回的 JSON 文本（兼容 ```json 包裹与前后多余文字）
 * @param {string} shen_content 模型原始输出
 * @returns {object|null}
 */
function shen_parseAiJson(shen_content) {
  if (!shen_content) return null;

  let shen_text = String(shen_content).trim();

  const shen_fence = shen_text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (shen_fence && shen_fence[1]) shen_text = shen_fence[1].trim();

  const shen_start = shen_text.indexOf("{");
  const shen_end = shen_text.lastIndexOf("}");
  if (shen_start < 0 || shen_end <= shen_start) return null;

  try {
    return JSON.parse(shen_text.slice(shen_start, shen_end + 1));
  } catch (shen_err) {
    return null;
  }
}

/**
 * 将 AI 原始结果规整为接口数据结构，goodsId 不存在则丢弃
 * @param {object|null} shen_aiData AI 解析后的对象
 * @param {Map<number, object>} shen_goodsMap 商品 id 映射
 * @returns {{ summary:string, tips:string[], recommendGoods:object[] }|null}
 */
function shen_normalizeAiResult(shen_aiData, shen_goodsMap) {
  if (!shen_aiData || typeof shen_aiData !== "object") return null;

  const shen_summary = String(shen_aiData.summary || "").trim();
  const shen_tips = Array.isArray(shen_aiData.tips)
    ? shen_aiData.tips
        .map(function (shen_tip) {
          return String(shen_tip || "").trim();
        })
        .filter(Boolean)
        .slice(0, 6)
    : [];

  const shen_recommendGoods = [];
  const shen_seen = new Set();

  if (Array.isArray(shen_aiData.recommendGoods)) {
    shen_aiData.recommendGoods.forEach(function (shen_item) {
      if (!shen_item || shen_recommendGoods.length >= 5) return;
      const shen_goodsId = Number(shen_item.goodsId);
      const shen_goods = shen_goodsMap.get(shen_goodsId);
      if (!shen_goodsId || !shen_goods || shen_seen.has(shen_goodsId)) return;
      shen_seen.add(shen_goodsId);
      shen_recommendGoods.push({
        shen_goodsId: shen_goodsId,
        shen_title: shen_goods.shen_title,
        shen_cover: shen_goods.shen_cover,
        shen_price: Number(shen_goods.shen_price) || 0,
        shen_reason: shen_limitText(String(shen_item.reason || "风格匹配，值得入手").trim(), 25)
      });
    });
  }

  if (!shen_recommendGoods.length) return null;

  return {
    summary: shen_summary || "已根据你的需求精选以下家居好物。",
    tips: shen_tips,
    recommendGoods: shen_recommendGoods
  };
}

/**
 * 兜底推荐：优先按风格标签过滤并用相似度排序，取不到则按库存取前 5
 * @param {object[]} shen_allGoods 全部商品
 * @param {{ style:string, budget:number }} shen_input 用户输入
 * @returns {{ summary:string, tips:string[], recommendGoods:object[] }}
 */
function shen_buildFallback(shen_allGoods, shen_input) {
  const shen_style = String(shen_input.style || "").trim();
  const shen_budget = Number(shen_input.budget) || 0;
  const shen_styleKey = shen_style.toLowerCase();

  let shen_filtered = [];
  if (shen_styleKey) {
    shen_filtered = shen_allGoods.filter(function (shen_goods) {
      const shen_tags = String(shen_goods.shen_tags || "").toLowerCase();
      const shen_title = String(shen_goods.shen_title || "").toLowerCase();
      return shen_tags.indexOf(shen_styleKey) >= 0 || shen_title.indexOf(shen_styleKey) >= 0;
    });
  }

  let shen_selected = [];

  if (shen_filtered.length) {
    const shen_virtualGoods = {
      shen_id: -1,
      shen_category_id: -1,
      shen_tags: shen_style,
      shen_price: shen_budget,
      shen_material: ""
    };
    shen_selected = shen_calcSimilarGoods(shen_virtualGoods, shen_filtered);
  }

  // 数量不足 5 件时，用库存最高的其他商品补齐
  if (shen_selected.length < 5) {
    const shen_selectedIds = new Set(
      shen_selected.map(function (shen_goods) {
        return Number(shen_goods.shen_id);
      })
    );
    const shen_rest = shen_allGoods
      .filter(function (shen_goods) {
        return !shen_selectedIds.has(Number(shen_goods.shen_id));
      })
      .sort(function (shen_a, shen_b) {
        return Number(shen_b.shen_stock) - Number(shen_a.shen_stock);
      });

    for (let shen_i = 0; shen_i < shen_rest.length && shen_selected.length < 5; shen_i += 1) {
      shen_selected.push(Object.assign({}, shen_rest[shen_i], { shen_score: 0 }));
    }
  }

  const shen_recommendGoods = shen_selected.slice(0, 5).map(function (shen_goods) {
    let shen_reason = "库存充足，性价比高";
    if (shen_styleKey) shen_reason = shen_style + "风格搭配推荐";
    else if (shen_budget > 0) shen_reason = "符合预算，实用好物";
    return {
      shen_goodsId: Number(shen_goods.shen_id),
      shen_title: shen_goods.shen_title,
      shen_cover: shen_goods.shen_cover,
      shen_price: Number(shen_goods.shen_price) || 0,
      shen_reason: shen_limitText(shen_reason, 25)
    };
  });

  const shen_summary =
    "已根据你的" +
    (shen_input.houseType ? shen_input.houseType + "、" : "") +
    (shen_style ? shen_style + "风格、" : "") +
    "预算需求，为你精选 " +
    shen_recommendGoods.length +
    " 件家居好物。";

  const shen_tips = [
    "大件家具先测量摆放尺寸，预留至少 60cm 的通行空间",
    "同一空间主色调控制在 2-3 种，整体更协调",
    shen_budget > 0 ? "预算 " + shen_budget + " 元内优先满足核心功能需求" : "按使用频率分配预算，常用家具可适当提高预算"
  ];

  return { summary: shen_summary, tips: shen_tips, recommendGoods: shen_recommendGoods };
}

/**
 * 生成家居搭配建议
 * POST /api/ai/generate-suggest
 * 请求体：{ shen_houseType, shen_style, shen_budget, shen_people, shen_question }
 */
async function shen_generateSuggest(shen_req, shen_res) {
  const shen_body = shen_req.body || {};
  const shen_input = {
    houseType: String(shen_body.shen_houseType || "").trim(),
    style: String(shen_body.shen_style || "").trim(),
    budgetText: String(shen_body.shen_budget || "").trim(),
    people: String(shen_body.shen_people || "").trim(),
    question: String(shen_body.shen_question || "").trim()
  };
  shen_input.budget = shen_parseBudget(shen_input.budgetText);

  if (!shen_input.houseType && !shen_input.style && !shen_input.budgetText && !shen_input.question) {
    return shen_res.json({ code: 400, msg: "请至少填写一项需求信息", data: null });
  }

  let shen_allGoods = [];

  try {
    const [shen_rows] = await shen_pool.query(
      "SELECT g.*, c.shen_name AS shen_category_name " +
        "FROM shen_goods g LEFT JOIN shen_category c ON g.shen_category_id = c.shen_id ORDER BY g.shen_id ASC"
    );
    shen_allGoods = shen_rows.map(shen_formatGoods);
  } catch (shen_err) {
    console.error("[素物家居][AI] 读取商品失败：", shen_err.message);
    return shen_res.json({ code: 500, msg: "服务器内部错误", data: null });
  }

  const shen_goodsMap = new Map();
  shen_allGoods.forEach(function (shen_goods) {
    shen_goodsMap.set(Number(shen_goods.shen_id), shen_goods);
  });

  // ====== 硬过滤：根据用户需求精准筛候选池 ======
  const shen_houseType = shen_input.houseType.toLowerCase();
  const shen_style = shen_input.style.toLowerCase();
  const shen_question = shen_input.question.toLowerCase();
  const shen_combined = shen_houseType + " " + shen_style + " " + shen_question;

  // 精确品类词典：用户可能提的词 → 商品品类名
  const shen_preciseCat = {
    // 家具
    桌子: ["客厅家具", "卧室家具"], 书桌: ["客厅家具"], 餐桌: ["客厅家具"],
    茶几: ["客厅家具"], 边几: ["客厅家具"], 床头柜: ["卧室家具"],
    床: ["卧室家具"], 床垫: ["卧室家具"], 床头: ["卧室家具"], 床尾: ["卧室家具"],
    沙发: ["客厅家具"], 沙发床: ["客厅家具"], 凳: ["客厅家具", "卧室家具"],
    椅: ["客厅家具", "卧室家具"],
    // 灯具
    灯: ["灯具照明"], 台灯: ["灯具照明"], 落地灯: ["灯具照明"], 吸顶灯: ["灯具照明"],
    吊灯: ["灯具照明"], 壁灯: ["灯具照明"], 夜灯: ["灯具照明"], 照明: ["灯具照明"],
    // 收纳
    收纳: ["收纳用品"], 整理: ["收纳用品"], 储物: ["收纳用品"], 置物: ["收纳用品"],
    筐: ["收纳用品"], 箱: ["收纳用品"], 衣柜: ["收纳用品"],
    // 软装
    地毯: ["软装布艺"], 抱枕: ["软装布艺"], 窗帘: ["软装布艺"], 床品: ["软装布艺"],
    被: ["软装布艺"], 软装: ["软装布艺"], 布艺: ["软装布艺"],
    // 花植
    花: ["绿植花艺"], 绿植: ["绿植花艺"], 植物: ["绿植花艺"], 花盆: ["绿植花艺"],
    花艺: ["绿植花艺"], 干花: ["绿植花艺"], 盆栽: ["绿植花艺"],
    // 餐厨
    餐具: ["餐厨用品"], 碗: ["餐厨用品"], 碟: ["餐厨用品"], 筷: ["餐厨用品"],
    砧板: ["餐厨用品"], 杯: ["餐厨用品"], 壶: ["餐厨用品"],
    // 智能
    智能: ["智能家居"], 扫地: ["智能家居"], 清洁: ["智能家居"], 吸尘器: ["智能家居"],
    门锁: ["智能家居"], 指纹: ["智能家居"], 夜灯: ["智能家居"]
  };
  // 空间 → 品类映射（仅在没提具体品类时走这条宽匹配）
  const shen_spaceCategory = {
    客厅: ["客厅家具", "软装布艺", "收纳用品", "灯具照明"],
    卧室: ["卧室家具", "软装布艺", "灯具照明", "收纳用品"],
    厨房: ["餐厨用品", "收纳用品"],
    餐厅: ["餐厨用品", "客厅家具"],
    书房: ["客厅家具", "收纳用品", "灯具照明"],
    卫生间: ["收纳用品", "软装布艺"],
    阳台: ["绿植花艺", "客厅家具", "收纳用品"]
  };

  let shen_candidate = [];
  let shen_mode = "broad"; // broad / precise

  // ===== 第一层：精确品类匹配 =====
  // 把用户提的每个品类词收集起来，去重
  const shen_hitCats = new Set();
  const shen_hitWords = [];
  Object.keys(shen_preciseCat).forEach(function (kw) {
    if (shen_combined.indexOf(kw) >= 0) {
      shen_hitWords.push(kw);
      (shen_preciseCat[kw] || []).forEach(function (c) { shen_hitCats.add(c); });
    }
  });

  if (shen_hitCats.size > 0) {
    shen_mode = "precise";
    const shen_styleSet = new Set();
    // 附加：风格词缩小范围（同品类内按风格筛）
    if (shen_style) {
      shen_allGoods.forEach(function (g) {
        const t = String(g.shen_title || "").toLowerCase();
        const tags = String(g.shen_tags || "").toLowerCase();
        if (t.indexOf(shen_style) >= 0 || tags.indexOf(shen_style) >= 0) shen_styleSet.add(g.shen_id);
      });
    }
    // 主筛选：必须在命中的品类内
    shen_candidate = shen_allGoods.filter(function (g) {
      if (!shen_hitCats.has(g.shen_category_name)) return false;
      // 同品类内：风格命中的优先，没命中的也要（风格词可能不存在）
      if (shen_styleSet.size > 0) return shen_styleSet.has(g.shen_id);
      return true;
    });
    // 风格没筛到时，退回到品类全集
    if (shen_candidate.length === 0) {
      shen_candidate = shen_allGoods.filter(function (g) {
        return shen_hitCats.has(g.shen_category_name);
      });
    }
  } else {
    // ===== 第二层：空间+风格宽匹配（没提具体品类时才走）=====
    shen_mode = "broad";
    // 风格筛选
    let shen_styleMatched = [];
    if (shen_style) {
      shen_styleMatched = shen_allGoods.filter(function (g) {
        const t = String(g.shen_title || "").toLowerCase();
        const tags = String(g.shen_tags || "").toLowerCase();
        return t.indexOf(shen_style) >= 0 || tags.indexOf(shen_style) >= 0;
      });
    }
    // 空间筛选
    const shen_spaces = Object.keys(shen_spaceCategory).filter(function (k) {
      return shen_combined.indexOf(k) >= 0;
    });
    let shen_spaceMatched = [];
    if (shen_spaces.length) {
      const allowedCats = [];
      shen_spaces.forEach(function (sp) {
        allowedCats.push.apply(allowedCats, shen_spaceCategory[sp]);
      });
      const set = new Set(allowedCats);
      shen_spaceMatched = shen_allGoods.filter(function (g) {
        return set.has(g.shen_category_name);
      });
    }
    // 合并：风格命中 ∪ 空间命中
    const styleIds = new Set(shen_styleMatched.map(function (g) { return g.shen_id; }));
    const spaceIds = new Set(shen_spaceMatched.map(function (g) { return g.shen_id; }));
    shen_candidate = shen_allGoods.filter(function (g) {
      return styleIds.has(g.shen_id) || spaceIds.has(g.shen_id);
    });
  }

  // ===== 预算兜底（留 +50%）=====
  if (shen_input.budget > 0) {
    const shen_max = Math.round(shen_input.budget * 1.5);
    shen_candidate = shen_candidate.filter(function (g) {
      return Number(g.shen_price) <= shen_max;
    });
  }

  // ===== 规模限制 =====
  // 精确模式：候选太少就放宽（同品类内全保留）
  // 宽匹配模式：候选太少则回退到前 12 件
  if (shen_candidate.length < 4) {
    if (shen_mode === "precise" && shen_hitCats.size > 0) {
      shen_candidate = shen_allGoods.filter(function (g) {
        return shen_hitCats.has(g.shen_category_name);
      });
    } else {
      shen_candidate = shen_allGoods.slice(0, 12);
    }
  }
  if (shen_candidate.length > 12) shen_candidate = shen_candidate.slice(0, 12);

  console.log("[素物家居][AI] 候选池 " + shen_candidate.length + "/" + shen_allGoods.length +
    "  mode=" + shen_mode +
    "  命中词=[" + shen_hitWords.join(",") + "]" +
    "  品类=[" + shen_candidate.map(function (g) { return g.shen_category_name; }).join(",") + "]");

  const shen_goodsCatalog = shen_candidate
    .map(function (shen_goods) {
      return (
        "id=" +
        shen_goods.shen_id +
        ',"' +
        shen_goods.shen_title +
        '"(' +
        (shen_goods.shen_category_name || "未分类") +
        ",￥" +
        shen_goods.shen_price +
        ")"
      );
    })
    .join("；");

  const shen_systemPrompt =
    "你是「素物家居」的专业家居搭配顾问。请只返回 JSON，不要输出任何多余文字或 Markdown 代码块。" +
    'JSON 结构必须为：{"summary":"整体建议（80字以内）","tips":["建议1","建议2","建议3"],' +
    '"recommendGoods":[{"goodsId":数字,"reason":"25字内推荐理由"}]}。' +
    "recommendGoods 必须从以下候选商品中选择 3-5 个（禁止编造 id、禁止选列表外的 id）：" +
    shen_goodsCatalog +
    "。每个 reason 必须描述它所对应的那件具体商品（比如选了茶几就写茶几相关的，不能写台灯或地毯），reason 要与用户户型、风格、预算相关。";

  const shen_userPrompt =
    "用户需求：\n" +
    "户型：" + (shen_input.houseType || "未填写") + "\n" +
    "风格：" + (shen_input.style || "未填写") + "\n" +
    "预算：" + (shen_input.budgetText || "未填写") + "\n" +
    "家庭人数：" + (shen_input.people || "未填写") + "\n" +
    "具体问题：" + (shen_input.question || "未填写") +
    "\n请给出家居好物推荐。";

  let shen_aiResult = null;
  let shen_fallback = false;
  let shen_errorMessage = "";

  try {
    const shen_content = await shen_callSiliconFlow([
      { role: "system", content: shen_systemPrompt },
      { role: "user", content: shen_userPrompt }
    ]);
    const shen_aiData = shen_parseAiJson(shen_content);
    shen_aiResult = shen_normalizeAiResult(shen_aiData, shen_goodsMap);
    if (!shen_aiResult) {
      shen_fallback = true;
      shen_errorMessage = "AI 返回内容无法解析或推荐商品无效";
    }
  } catch (shen_err) {
    shen_fallback = true;
    shen_errorMessage = shen_err && shen_err.name === "AbortError" ? "AI 接口请求超时" : String(shen_err.message || shen_err);
    console.error("[素物家居][AI] 调用失败，启用兜底推荐：", shen_errorMessage);
  }

  if (shen_fallback || !shen_aiResult) {
    shen_fallback = true;
    if (!shen_errorMessage) shen_errorMessage = "AI 推荐结果为空";
    shen_aiResult = shen_buildFallback(shen_candidate, shen_input);
  }

  // 记录 AI 对话（失败时 llm_result 记录错误信息）
  try {
    const shen_userInput = JSON.stringify({
      shen_houseType: shen_input.houseType,
      shen_style: shen_input.style,
      shen_budget: shen_input.budgetText,
      shen_people: shen_input.people,
      shen_question: shen_input.question
    });
    const shen_llmResult = shen_fallback
      ? JSON.stringify({ error: shen_errorMessage })
      : JSON.stringify(shen_aiResult);

    await shen_pool.query("INSERT INTO shen_ai_chat (shen_user_input, shen_llm_result) VALUES (?, ?)", [
      shen_userInput,
      shen_llmResult
    ]);
  } catch (shen_err) {
    console.error("[素物家居][AI] 写入对话记录失败：", shen_err.message);
  }

  shen_res.json({
    code: 0,
    msg: shen_fallback ? "AI 服务暂不可用，已为你智能推荐" : "AI 推荐成功",
    data: {
      shen_summary: shen_aiResult.summary,
      shen_tips: shen_aiResult.tips,
      shen_recommendGoods: shen_aiResult.recommendGoods,
      shen_fallback: shen_fallback
    }
  });
}

module.exports = { shen_generateSuggest };
