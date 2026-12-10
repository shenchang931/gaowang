/*
姓名：沈畅 | 学号：24001010931 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
家居好物 - AI 家居智能顾问页脚本（shen_ai.js）
功能：表单校验、调用 /api/ai/generate-suggest（45 秒超时）、结果渲染、异常降级、
      最近 5 次提问记录（localStorage: shen_ai_history）。
依赖：shen_common.js（shen_escapeHtml / shen_formatPrice / shen_showToast）
*/
(function (window, document) {
  "use strict";

  var shen_AI_URL = "/api/ai/generate-suggest";
  var shen_AI_TIMEOUT = 45000; // 接口耗时 10~30 秒，客户端兜底 45 秒
  var shen_HISTORY_KEY = "shen_ai_history";
  var shen_HISTORY_MAX = 5;
  var shen_FALLBACK_IMG = "./images/photo/shen_goods_sofa.jpg";
  var shen_PLACEHOLDER_IMG = "./images/photo/shen_hero_02.jpg";

  // 失败时的站内热门商品（与数据库 shen_goods 中的真实商品对应）
  var shen_HOT_GOODS = [
    { shen_goodsId: 5, shen_title: "简约原木茶几" },
    { shen_goodsId: 4, shen_title: "北欧实木布艺三人沙发" }
  ];

  // 失败时的 3 条通用选购建议
  var shen_STATIC_TIPS = [
    "先量尺寸再下单，大件家具四周预留至少 60cm 的通行与开门空间。",
    "同一空间的木色与主色调控制在 2-3 种，视觉更统一耐看。",
    "预算有限时优先满足高频使用的功能，收纳与照明最值得投入。"
  ];

  var shen_elForm = null;
  var shen_elResult = null;
  var shen_elHouseType = null;
  var shen_elStyle = null;
  var shen_elBudget = null;
  var shen_elPeople = null;
  var shen_elQuestion = null;
  var shen_elCounter = null;
  var shen_elSubmit = null;
  var shen_elSubmitIcon = null;
  var shen_elSubmitText = null;
  var shen_elBudgetError = null;
  var shen_elQuestionError = null;
  var shen_elHistory = null;
  var shen_elHistoryList = null;

  var shen_isLoading = false;

  /* ================= 工具 ================= */

  // 图片加载失败兜底
  function shen_bindImgFallback(shen_root) {
    var shen_imgs = shen_root.querySelectorAll("img");
    for (var shen_i = 0; shen_i < shen_imgs.length; shen_i++) {
      shen_imgs[shen_i].onerror = function () {
        console.error("[家居好物][AI] 图片加载失败，使用兜底图：", this.getAttribute("src"));
        this.onerror = null;
        this.src = shen_FALLBACK_IMG;
      };
    }
  }

  // 显示行内错误
  function shen_setFieldError(shen_errorEl, shen_msg) {
    if (!shen_errorEl) return;
    if (shen_msg) {
      shen_errorEl.textContent = shen_msg;
      shen_errorEl.hidden = false;
    } else {
      shen_errorEl.textContent = "";
      shen_errorEl.hidden = true;
    }
  }

  // 更新字数统计
  function shen_updateCounter() {
    if (!shen_elQuestion || !shen_elCounter) return;
    var shen_len = Array.from(shen_elQuestion.value).length;
    shen_elCounter.textContent = shen_len + " / 200";
  }

  // 按钮 loading 状态切换
  function shen_setLoading(shen_loading) {
    shen_isLoading = shen_loading;
    if (!shen_elSubmit) return;

    shen_elSubmit.disabled = shen_loading;
    if (shen_loading) {
      shen_elSubmit.classList.add("is-loading");
      if (shen_elSubmitIcon) shen_elSubmitIcon.className = "ri-loader-4-line";
      if (shen_elSubmitText) shen_elSubmitText.textContent = "AI 正在思考…";
    } else {
      shen_elSubmit.classList.remove("is-loading");
      if (shen_elSubmitIcon) shen_elSubmitIcon.className = "iconfont icon-yijianfankui";
      if (shen_elSubmitText) shen_elSubmitText.textContent = "生成选购建议";
    }
  }

  /* ================= 表单校验 ================= */

  function shen_validateForm() {
    var shen_ok = true;
    var shen_budgetRaw = shen_elBudget ? shen_elBudget.value.trim() : "";
    var shen_budget = Number(shen_budgetRaw);
    var shen_question = shen_elQuestion ? shen_elQuestion.value.trim() : "";

    shen_setFieldError(shen_elBudgetError, "");

    if (!shen_budgetRaw || !isFinite(shen_budget)) {
      shen_setFieldError(shen_elBudgetError, "请输入有效的预算金额（数字）");
      shen_ok = false;
    } else if (shen_budget < 500 || shen_budget > 100000) {
      shen_setFieldError(shen_elBudgetError, "预算请填写 500 ~ 100000 元之间的金额");
      shen_ok = false;
    }

    if (!shen_question) {
      shen_setFieldError(shen_elQuestionError, "请简单描述你的需求，例如空间、用途或偏好");
      shen_ok = false;
    } else {
      shen_setFieldError(shen_elQuestionError, "");
    }

    if (!shen_ok) {
      console.error("[家居好物][AI] 表单校验未通过", {
        shen_budget: shen_budgetRaw,
        shen_question: shen_question
      });
    }

    return shen_ok;
  }

  /* ================= 结果渲染 ================= */

  function shen_placeholderHtml() {
    return (
      '<div class="shen_ai__placeholder">' +
      '<img src="' + shen_PLACEHOLDER_IMG + '" alt="AI 家居顾问引导插图">' +
      '<p class="shen_ai__placeholder-title">让 AI 为你挑一套搭配</p>' +
      '<p class="shen_ai__placeholder-desc">填写左侧需求，AI 会结合户型、风格、预算与居住人群，' +
      "给出方案总结、选购贴士与推荐好物。</p>" +
      "</div>"
    );
  }

  function shen_renderPlaceholder() {
    shen_elResult.innerHTML = shen_placeholderHtml();
    shen_bindImgFallback(shen_elResult);
  }

  function shen_renderThinking() {
    shen_elResult.innerHTML =
      '<div class="shen_ai__thinking">' +
      '<div class="shen_ai__thinking-head">' +
      '<span class="shen_ai__thinking-spinner"></span>' +
      '<span>AI 正在思考</span>' +
      '<span class="shen_ai__dots" aria-hidden="true"><span></span><span></span><span></span></span>' +
      "</div>" +
      '<div class="shen_ai__skeleton">' +
      '<div class="shen_ai__skeleton-bar"></div>' +
      '<div class="shen_ai__skeleton-bar"></div>' +
      '<div class="shen_ai__skeleton-bar"></div>' +
      "</div>" +
      '<div class="shen_ai__skeleton">' +
      '<div class="shen_ai__skeleton-bar"></div>' +
      '<div class="shen_ai__skeleton-bar"></div>' +
      '<div class="shen_ai__skeleton-bar"></div>' +
      "</div>" +
      "</div>";
    console.log("[家居好物][AI] 已进入思考中状态，等待接口响应…");
  }

  function shen_renderTipList(shen_tips) {
    var shen_html = '<ul class="shen_ai__tips-list">';
    shen_tips.forEach(function (shen_tip) {
      shen_html +=
        '<li class="shen_ai__tip"><i class="ri-checkbox-circle-line"></i>' +
        "<span>" + shen_escapeHtml(shen_tip) + "</span></li>";
    });
    shen_html += "</ul>";
    return shen_html;
  }

  function shen_goodHtml(shen_good) {
    var shen_goodsId = parseInt(shen_good.shen_goodsId, 10);
    if (!Number.isFinite(shen_goodsId) || shen_goodsId <= 0) return "";
    var shen_cover = shen_good.shen_cover || shen_FALLBACK_IMG;
    var shen_title = shen_good.shen_title || "家居好物";
    var shen_reason = shen_good.shen_reason || "风格匹配，值得入手";

    return (
      '<a class="shen_ai__good" href="./detail.html?id=' + encodeURIComponent(shen_goodsId) + '">' +
      '<span class="shen_ai__good-cover">' +
      '<img src="' + shen_escapeHtml(shen_cover) + '" alt="' + shen_escapeHtml(shen_title) + '" loading="lazy">' +
      "</span>" +
      '<span class="shen_ai__good-body">' +
      '<span class="shen_ai__good-title">' + shen_escapeHtml(shen_title) + "</span>" +
      '<span class="shen_ai__good-reason"><i class="ri-lightbulb-flash-line"></i>' +
      shen_escapeHtml(shen_reason) + "</span>" +
      '<span class="shen_ai__good-price">' + shen_formatPrice(shen_good.shen_price) + "</span>" +
      "</span>" +
      '<i class="iconfont icon-gengduo shen_ai__good-arrow"></i>' +
      "</a>"
    );
  }

  function shen_renderResult(shen_data) {
    var shen_summary = String(shen_data.shen_summary || "已根据你的需求精选以下家居好物。");
    var shen_tips = Array.isArray(shen_data.shen_tips) ? shen_data.shen_tips : [];
    var shen_goods = Array.isArray(shen_data.shen_recommendGoods) ? shen_data.shen_recommendGoods : [];
    var shen_fallback = shen_data.shen_fallback === true;

    console.log("[家居好物][AI] 渲染结果：", {
      shen_summary: shen_summary,
      shen_tips: shen_tips,
      shen_recommendGoods: shen_goods,
      shen_fallback: shen_fallback
    });

    var shen_html = '<div class="shen_ai__body">';

    if (shen_fallback) {
      shen_html +=
        '<div class="shen_ai__notice"><i class="iconfont icon-tongzhi "></i>' +
        "<span>AI 服务繁忙，已为你推荐相似好物。</span></div>";
    }

    shen_html +=
      '<div class="shen_ai__summary">' +
      '<h3 class="shen_ai__block-title"><i class="iconfont icon-yijianfankui "></i>方案总结</h3>' +
      '<p class="shen_ai__summary-text">' + shen_escapeHtml(shen_summary) + "</p>" +
      "</div>";

    if (shen_tips.length) {
      shen_html +=
        '<div class="shen_ai__tips">' +
        '<h3 class="shen_ai__block-title"><i class="ri-lightbulb-flash-line"></i>选购小贴士</h3>' +
        shen_renderTipList(shen_tips) +
        "</div>";
    }

    shen_html +=
      '<div class="shen_ai__tips">' +
      '<h3 class="shen_ai__block-title"><i class="iconfont icon-gouwuche "></i>为你推荐的好物</h3>' +
      '<div class="shen_ai__goods" id="shen_ai_goods">';

    var shen_cardCount = 0;
    shen_goods.forEach(function (shen_good) {
      var shen_card = shen_goodHtml(shen_good || {});
      if (shen_card) {
        shen_html += shen_card;
        shen_cardCount += 1;
      }
    });

    if (!shen_cardCount) {
      shen_html += '<p class="shen_ai__summary-text">暂时没有匹配到合适的商品，换个描述试试。</p>';
    }

    shen_html += "</div></div></div>";

    shen_elResult.innerHTML = shen_html;
    shen_bindImgFallback(shen_elResult);
  }

  function shen_renderFailure(shen_msg) {
    var shen_tipsHtml = "";
    shen_STATIC_TIPS.forEach(function (shen_tip) {
      shen_tipsHtml +=
        '<li class="shen_ai__tip"><i class="ri-checkbox-circle-line"></i>' +
        "<span>" + shen_escapeHtml(shen_tip) + "</span></li>";
    });

    var shen_linksHtml = "";
    shen_HOT_GOODS.forEach(function (shen_good) {
      shen_linksHtml +=
        '<a class="shen_ai__static-link" href="./detail.html?id=' +
        encodeURIComponent(shen_good.shen_goodsId) + '">' +
        '<i class="iconfont icon-good "></i>站内热门：' + shen_escapeHtml(shen_good.shen_title) + "</a>";
    });

    shen_elResult.innerHTML =
      '<div class="shen_ai__static">' +
      '<div class="shen_ai__static-head">' +
      '<i class="ri-cloud-off-line"></i>' +
      "<div>" +
      "<h3>AI 暂时走神了</h3>" +
      "<p>" + shen_escapeHtml(shen_msg || "未能获取 AI 建议") +
      "。先看看通用选购建议，或直接逛逛站内热门好物。</p>" +
      "</div></div>" +
      '<div class="shen_ai__tips">' +
      '<h3 class="shen_ai__block-title"><i class="ri-lightbulb-flash-line"></i>通用选购建议</h3>' +
      '<ul class="shen_ai__tips-list">' + shen_tipsHtml + "</ul>" +
      "</div>" +
      '<div class="shen_ai__static-links">' + shen_linksHtml + "</div>" +
      "</div>";

    console.error("[家居好物][AI] 已展示静态降级建议：" + (shen_msg || ""));
  }

  /* ================= 接口请求 ================= */

  function shen_requestSuggest(shen_payload) {
    return new Promise(function (shen_resolve, shen_reject) {
      var shen_controller = new window.AbortController();
      var shen_timer = window.setTimeout(function () {
        shen_controller.abort();
      }, shen_AI_TIMEOUT);

      console.log("[家居好物][AI] 请求：" + shen_AI_URL, shen_payload);

      window
        .fetch(shen_AI_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(shen_payload),
          cache: "no-store",
          signal: shen_controller.signal
        })
        .then(function (shen_res) {
          if (!shen_res.ok) {
            throw new Error("接口返回状态码 " + shen_res.status);
          }
          return shen_res.json();
        })
        .then(function (shen_json) {
          window.clearTimeout(shen_timer);
          shen_resolve(shen_json);
        })
        .catch(function (shen_err) {
          window.clearTimeout(shen_timer);
          shen_reject(shen_err);
        });
    });
  }

  /* ================= 历史记录 ================= */

  function shen_readHistory() {
    var shen_raw = window.localStorage.getItem(shen_HISTORY_KEY);
    if (!shen_raw) return [];
    try {
      var shen_list = JSON.parse(shen_raw);
      return Array.isArray(shen_list) ? shen_list : [];
    } catch (shen_err) {
      console.error("[家居好物][AI] 历史记录解析失败，已忽略", shen_err);
      return [];
    }
  }

  function shen_saveHistory(shen_payload) {
    var shen_list = shen_readHistory();
    var shen_entry = {
      shen_houseType: shen_payload.shen_houseType,
      shen_style: shen_payload.shen_style,
      shen_budget: shen_payload.shen_budget,
      shen_people: shen_payload.shen_people,
      shen_question: shen_payload.shen_question,
      shen_time: Date.now()
    };

    // 去重：相同需求只保留最新一条
    shen_list = shen_list.filter(function (shen_item) {
      return !(
        shen_item &&
        shen_item.shen_question === shen_entry.shen_question &&
        String(shen_item.shen_houseType) === String(shen_entry.shen_houseType) &&
        String(shen_item.shen_style) === String(shen_entry.shen_style) &&
        String(shen_item.shen_budget) === String(shen_entry.shen_budget) &&
        String(shen_item.shen_people) === String(shen_entry.shen_people)
      );
    });

    shen_list.unshift(shen_entry);
    shen_list = shen_list.slice(0, shen_HISTORY_MAX);

    try {
      window.localStorage.setItem(shen_HISTORY_KEY, JSON.stringify(shen_list));
      console.log("[家居好物][AI] 最近提问已保存", shen_list);
    } catch (shen_err) {
      console.error("[家居好物][AI] 历史记录保存失败", shen_err);
    }

    shen_renderHistory();
  }

  function shen_renderHistory() {
    if (!shen_elHistory || !shen_elHistoryList) return;

    var shen_list = shen_readHistory();
    if (!shen_list.length) {
      shen_elHistory.hidden = true;
      shen_elHistoryList.innerHTML = "";
      return;
    }

    var shen_html = "";
    shen_list.forEach(function (shen_item, shen_index) {
      var shen_label = shen_item.shen_question || "未填写需求描述";
      var shen_meta =
        (shen_item.shen_houseType || "") +
        (shen_item.shen_style ? " · " + shen_item.shen_style : "") +
        (shen_item.shen_budget ? " · ¥" + shen_item.shen_budget : "");
      shen_html +=
        '<button class="shen_ai__history-item" type="button" data-index="' + shen_index + '"' +
        ' title="' + shen_escapeHtml(shen_meta + "｜" + shen_label) + '">' +
        "<i class=\"ri-time-line\"></i> " + shen_escapeHtml(shen_label) +
        "</button>";
    });

    shen_elHistoryList.innerHTML = shen_html;
    shen_elHistory.hidden = false;
  }

  // 把某条历史回填到表单
  function shen_fillForm(shen_item) {
    if (!shen_item) return;

    if (shen_elHouseType && shen_item.shen_houseType) shen_elHouseType.value = shen_item.shen_houseType;
    if (shen_elStyle && shen_item.shen_style) shen_elStyle.value = shen_item.shen_style;
    if (shen_elPeople && shen_item.shen_people) shen_elPeople.value = shen_item.shen_people;
    if (shen_elBudget && shen_item.shen_budget !== undefined && shen_item.shen_budget !== null) {
      shen_elBudget.value = shen_item.shen_budget;
    }
    if (shen_elQuestion) shen_elQuestion.value = shen_item.shen_question || "";

    shen_setFieldError(shen_elBudgetError, "");
    shen_setFieldError(shen_elQuestionError, "");
    shen_updateCounter();

    console.log("[家居好物][AI] 已回填历史提问", shen_item);
    shen_showToast("已回填上次的提问，可直接生成建议", "success");

    if (shen_elForm) {
      shen_elForm.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  /* ================= 事件 ================= */

  function shen_handleSubmit(shen_event) {
    shen_event.preventDefault();
    if (shen_isLoading) return;

    if (!shen_validateForm()) {
      if (shen_elBudgetError && !shen_elBudgetError.hidden) {
        shen_elBudget.focus();
      } else if (shen_elQuestionError && !shen_elQuestionError.hidden) {
        shen_elQuestion.focus();
      }
      shen_showToast("请先补全需求信息", "error");
      return;
    }

    var shen_payload = {
      shen_houseType: shen_elHouseType ? shen_elHouseType.value : "",
      shen_style: shen_elStyle ? shen_elStyle.value : "",
      shen_budget: Number(shen_elBudget.value),
      shen_people: shen_elPeople ? shen_elPeople.value : "",
      shen_question: shen_elQuestion.value.trim()
    };

    shen_renderThinking();
    shen_setLoading(true);
    shen_saveHistory(shen_payload);

    shen_requestSuggest(shen_payload)
      .then(
        function (shen_json) {
          console.log("[家居好物][AI] 接口响应：", shen_json);
          if (!shen_json || shen_json.code !== 0 || !shen_json.data) {
            var shen_msg = (shen_json && shen_json.msg) || "AI 服务返回异常";
            shen_renderFailure(shen_msg);
            shen_showToast("AI 服务繁忙，已切换为通用建议", "error");
            return;
          }
          shen_renderResult(shen_json.data);
          shen_showToast(shen_json.msg || "选购建议已生成", "success");
        },
        function (shen_err) {
          var shen_isTimeout = shen_err && shen_err.name === "AbortError";
          var shen_msg = shen_isTimeout ? "AI 响应超时（超过 45 秒）" : "网络异常，未能连接 AI 服务";
          console.error("[家居好物][AI] 请求失败：", shen_isTimeout ? "请求超时（45 秒）" : shen_err);
          shen_renderFailure(shen_msg);
          shen_showToast(shen_msg + "，已展示通用建议", "error");
        }
      )
      .then(function () {
        shen_setLoading(false);
      });
  }

  function shen_init() {
    shen_elForm = document.getElementById("shen_ai_form");
    shen_elResult = document.getElementById("shen_ai_result");
    shen_elHouseType = document.getElementById("shen_ai_houseType");
    shen_elStyle = document.getElementById("shen_ai_style");
    shen_elBudget = document.getElementById("shen_ai_budget");
    shen_elPeople = document.getElementById("shen_ai_people");
    shen_elQuestion = document.getElementById("shen_ai_question");
    shen_elCounter = document.getElementById("shen_ai_counter");
    shen_elSubmit = document.getElementById("shen_ai_submit");
    shen_elSubmitIcon = document.getElementById("shen_ai_submit_icon");
    shen_elSubmitText = document.getElementById("shen_ai_submit_text");
    shen_elBudgetError = document.getElementById("shen_ai_budget_error");
    shen_elQuestionError = document.getElementById("shen_ai_question_error");
    shen_elHistory = document.getElementById("shen_ai_history");
    shen_elHistoryList = document.getElementById("shen_ai_history_list");

    if (!shen_elForm || !shen_elResult || !shen_elQuestion || !shen_elSubmit) {
      console.error("[家居好物][AI] 页面结构缺失，初始化终止");
      return;
    }

    shen_renderPlaceholder();
    shen_updateCounter();
    shen_renderHistory();

    shen_elForm.addEventListener("submit", shen_handleSubmit);

    shen_elQuestion.addEventListener("input", function () {
      shen_updateCounter();
      shen_setFieldError(shen_elQuestionError, "");
    });

    shen_elBudget.addEventListener("input", function () {
      shen_setFieldError(shen_elBudgetError, "");
    });

    shen_elHistoryList.addEventListener("click", function (shen_event) {
      var shen_btn = shen_event.target.closest(".shen_ai__history-item");
      if (!shen_btn) return;
      var shen_index = parseInt(shen_btn.getAttribute("data-index"), 10);
      if (!Number.isFinite(shen_index)) return;
      var shen_list = shen_readHistory();
      shen_fillForm(shen_list[shen_index]);
    });

    console.log("[家居好物][AI] 页面初始化完成");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", shen_init);
  } else {
    shen_init();
  }
})(window, document);
