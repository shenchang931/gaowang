/*
姓名：沈畅 | 学号：24001010931 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
家居好物 - 搜索结果页脚本（shen_search.js）
功能：关键词搜索、关键词高亮、分页（无刷新）、搜索历史（localStorage）、热门搜索。
依赖：shen_common.js（shen_apiGet / shen_formatPrice / shen_escapeHtml / shen_showToast / shen_getQuery）
*/
(function (window, document) {
  "use strict";

  var shen_FALLBACK_IMG = "./images/banner/shen_banner_01.svg";
  var shen_PAGE_SIZE = 8;
  var shen_HISTORY_KEY = "shen_search_history";
  var shen_HISTORY_MAX = 8;
  var shen_HOT_WORDS = ["收纳", "原木", "客厅", "灯具", "床品", "餐厨", "绿植", "智能"];

  // 页面状态
  var shen_state = {
    kw: "",
    page: 1,
    size: shen_PAGE_SIZE,
    total: 0,
    seq: 0
  };

  var shen_elForm = null;
  var shen_elInput = null;
  var shen_elDefault = null;
  var shen_elResult = null;
  var shen_elResultKw = null;
  var shen_elCount = null;
  var shen_elBody = null;
  var shen_elHistory = null;
  var shen_elHot = null;
  var shen_elClear = null;

  /* ================= 工具 ================= */

  function shen_imgFallback(shen_img) {
    shen_img.onerror = function () {
      shen_img.onerror = null;
      shen_img.src = shen_FALLBACK_IMG;
    };
  }

  function shen_splitTags(shen_tags) {
    if (!shen_tags) return [];
    return String(shen_tags)
      .split(/[,，、]/)
      .map(function (shen_tag) {
        return shen_tag.trim();
      })
      .filter(function (shen_tag) {
        return !!shen_tag;
      })
      .slice(0, 3);
  }

  /**
   * 关键词高亮：先按原始文本定位，再分段转义，避免破坏转义后的实体，防止 XSS
   */
  function shen_highlight(shen_text, shen_kw) {
    var shen_source = String(shen_text === null || shen_text === undefined ? "" : shen_text);
    var shen_keyword = String(shen_kw || "").trim();
    if (!shen_keyword) return shen_escapeHtml(shen_source);

    var shen_lowerSource = shen_source.toLowerCase();
    var shen_lowerKeyword = shen_keyword.toLowerCase();
    var shen_html = "";
    var shen_from = 0;
    var shen_index = shen_lowerSource.indexOf(shen_lowerKeyword);

    while (shen_index !== -1) {
      shen_html += shen_escapeHtml(shen_source.slice(shen_from, shen_index));
      shen_html +=
        '<mark class="shen_search__mark">' +
        shen_escapeHtml(shen_source.substr(shen_index, shen_keyword.length)) +
        "</mark>";
      shen_from = shen_index + shen_keyword.length;
      shen_index = shen_lowerSource.indexOf(shen_lowerKeyword, shen_from);
    }

    shen_html += shen_escapeHtml(shen_source.slice(shen_from));
    return shen_html;
  }

  /* ================= 搜索历史（localStorage） ================= */

  function shen_readHistory() {
    try {
      var shen_raw = window.localStorage.getItem(shen_HISTORY_KEY);
      if (!shen_raw) return [];
      var shen_list = JSON.parse(shen_raw);
      if (!Array.isArray(shen_list)) return [];
      return shen_list
        .filter(function (shen_item) {
          return typeof shen_item === "string" && shen_item.trim() !== "";
        })
        .slice(0, shen_HISTORY_MAX);
    } catch (shen_err) {
      console.error("[家居好物][搜索] 搜索历史读取失败", shen_err);
      return [];
    }
  }

  function shen_writeHistory(shen_list) {
    try {
      window.localStorage.setItem(shen_HISTORY_KEY, JSON.stringify(shen_list.slice(0, shen_HISTORY_MAX)));
      console.log("[家居好物][搜索] 搜索历史已更新：", shen_list);
    } catch (shen_err) {
      console.error("[家居好物][搜索] 搜索历史写入失败", shen_err);
    }
  }

  function shen_addHistory(shen_kw) {
    var shen_kwText = String(shen_kw || "").trim();
    if (!shen_kwText) return;

    var shen_list = shen_readHistory().filter(function (shen_item) {
      return shen_item !== shen_kwText;
    });
    shen_list.unshift(shen_kwText);
    shen_writeHistory(shen_list);
    shen_renderHistory();
  }

  function shen_clearHistory() {
    try {
      window.localStorage.removeItem(shen_HISTORY_KEY);
      console.log("[家居好物][搜索] 搜索历史已清空");
    } catch (shen_err) {
      console.error("[家居好物][搜索] 搜索历史清空失败", shen_err);
    }
    shen_renderHistory();
  }

  function shen_renderHistory() {
    var shen_list = shen_readHistory();

    shen_elClear.style.display = shen_list.length ? "inline-flex" : "none";

    if (!shen_list.length) {
      shen_elHistory.innerHTML = '<p class="shen_search__hint">暂无搜索历史，试试下面的热门关键词。</p>';
      return;
    }

    var shen_html = "";
    shen_list.forEach(function (shen_kw) {
      shen_html +=
        '<button class="shen_search__chip" type="button" data-kw="' +
        shen_escapeHtml(shen_kw) +
        '"><i class="iconfont icon-dingdan "></i> ' +
        shen_escapeHtml(shen_kw) +
        "</button>";
    });
    shen_elHistory.innerHTML = shen_html;
  }

  function shen_renderHot() {
    var shen_html = "";
    shen_HOT_WORDS.forEach(function (shen_kw) {
      shen_html +=
        '<button class="shen_search__chip shen_search__chip--hot" type="button" data-kw="' +
        shen_escapeHtml(shen_kw) +
        '"><i class="iconfont icon-good "></i> ' +
        shen_escapeHtml(shen_kw) +
        "</button>";
    });
    shen_elHot.innerHTML = shen_html;
  }

  /* ================= 卡片渲染 ================= */

  function shen_cardHtml(shen_goods) {
    var shen_tags = shen_splitTags(shen_goods.shen_tags)
      .map(function (shen_tag) {
        return '<span class="shen_goods__tag">' + shen_highlight(shen_tag, shen_state.kw) + "</span>";
      })
      .join("");

    var shen_cover = shen_goods.shen_cover || shen_FALLBACK_IMG;
    var shen_stock = Number(shen_goods.shen_stock) || 0;

    return (
      '<a class="shen_goods" href="./detail.html?id=' + encodeURIComponent(shen_goods.shen_id) + '">' +
      '<span class="shen_goods__cover">' +
      '<img src="' + shen_escapeHtml(shen_cover) + '" alt="' + shen_escapeHtml(shen_goods.shen_title) + '" loading="lazy">' +
      "</span>" +
      '<div class="shen_goods__body">' +
      '<h3 class="shen_goods__title">' + shen_highlight(shen_goods.shen_title, shen_state.kw) + "</h3>" +
      (shen_tags ? '<div class="shen_search__tags">' + shen_tags + "</div>" : "") +
      '<p class="shen_search__meta">' +
      '<span><i class="iconfont icon-shoucang "></i> ' + shen_escapeHtml(shen_goods.shen_category_name || "未分类") + "</span>" +
      '<span><i class="ri-leaf-line"></i> ' + shen_escapeHtml(shen_goods.shen_material || "混搭材质") + "</span>" +
      "</p>" +
      '<div class="shen_goods__meta">' +
      '<span class="shen_goods__price-wrap">' +
      '<span class="shen_goods__price">' + shen_formatPrice(shen_goods.shen_price) + "</span>" +
      '<span class="shen_goods__member">会员价</span>' +
      "</span>" +
      '<span class="shen_search__stock">库存 ' + shen_stock + "</span>" +
      "</div>" +
      "</div>" +
      "</a>"
    );
  }

  function shen_bindImgFallback() {
    var shen_imgs = shen_elBody.querySelectorAll(".shen_goods__cover img");
    for (var shen_i = 0; shen_i < shen_imgs.length; shen_i++) {
      shen_imgFallback(shen_imgs[shen_i]);
    }
  }

  /* ================= 分页 ================= */

  function shen_pageNumbers(shen_current, shen_pages) {
    var shen_nums = [];
    var shen_max = 7;
    if (shen_pages <= shen_max) {
      for (var shen_i = 1; shen_i <= shen_pages; shen_i++) shen_nums.push(shen_i);
      return shen_nums;
    }
    var shen_start = Math.max(1, shen_current - 3);
    var shen_end = Math.min(shen_pages, shen_start + shen_max - 1);
    shen_start = Math.max(1, shen_end - shen_max + 1);
    for (var shen_j = shen_start; shen_j <= shen_end; shen_j++) shen_nums.push(shen_j);
    return shen_nums;
  }

  function shen_renderPager() {
    var shen_oldPager = shen_elBody.querySelector(".shen_pager");
    if (shen_oldPager) shen_oldPager.remove();

    var shen_pages = Math.max(1, Math.ceil(shen_state.total / shen_state.size));
    if (shen_state.total === 0 || shen_pages <= 1) return;

    var shen_html = '<nav class="shen_pager" aria-label="分页">';
    shen_html +=
      '<button type="button" class="shen_pager__btn" data-page="' + (shen_state.page - 1) + '"' +
      (shen_state.page <= 1 ? " disabled" : "") +
      '><i class="iconfont icon-fanhui "></i> 上一页</button>';

    shen_pageNumbers(shen_state.page, shen_pages).forEach(function (shen_num) {
      shen_html +=
        '<button type="button" class="shen_pager__btn' +
        (shen_num === shen_state.page ? " shen_pager__btn--active" : "") +
        '" data-page="' + shen_num + '">' + shen_num + "</button>";
    });

    shen_html +=
      '<button type="button" class="shen_pager__btn" data-page="' + (shen_state.page + 1) + '"' +
      (shen_state.page >= shen_pages ? " disabled" : "") +
      '>下一页 <i class="iconfont icon-gengduo "></i></button>';
    shen_html += '<span class="shen_pager__info">第 ' + shen_state.page + " / " + shen_pages + " 页</span>";
    shen_html += "</nav>";

    shen_elBody.insertAdjacentHTML("beforeend", shen_html);
  }

  /* ================= 搜索流程 ================= */

  function shen_syncUrl() {
    var shen_params = new window.URLSearchParams();
    shen_params.set("kw", shen_state.kw);
    if (shen_state.page > 1) shen_params.set("page", String(shen_state.page));
    var shen_url = window.location.pathname + "?" + shen_params.toString();
    window.history.replaceState(null, "", shen_url);
    console.log("[家居好物][搜索] 地址栏已同步：" + shen_url);
  }

  function shen_showLoading() {
    shen_elBody.innerHTML =
      '<div class="shen_loading"><span class="shen_loading__spinner"></span><span>正在搜索…</span></div>';
    shen_elCount.textContent = "正在搜索…";
  }

  function shen_showEmpty(shen_isError, shen_msg) {
    var shen_html = '<div class="shen_empty">';
    if (shen_isError) {
      shen_html += '<i class="iconfont icon-tongzhi "></i>';
      shen_html += '<p class="shen_empty__title">搜索失败</p>';
      shen_html += '<p class="shen_empty__desc">' + shen_escapeHtml(shen_msg || "请稍后再试") + "</p>";
    } else {
      shen_html += '<i class="iconfont icon-sousuo "></i>';
      shen_html +=
        '<p class="shen_empty__title">没有找到与「' + shen_escapeHtml(shen_state.kw) + "」相关的商品</p>";
      shen_html += '<p class="shen_empty__desc">换个关键词试试，或看看这些热门搜索：</p>';
      shen_html += '<div class="shen_search__recommend">';
      shen_HOT_WORDS.slice(0, 6).forEach(function (shen_kw) {
        shen_html +=
          '<button class="shen_search__chip" type="button" data-kw="' +
          shen_escapeHtml(shen_kw) +
          '">' + shen_escapeHtml(shen_kw) + "</button>";
      });
      shen_html += "</div>";
    }
    shen_html += "</div>";
    shen_elBody.innerHTML = shen_html;
  }

  function shen_renderResults(shen_data) {
    var shen_list = shen_data.shen_list || [];

    shen_elCount.innerHTML = "找到 <strong>" + shen_state.total + "</strong> 个结果";

    if (!shen_list.length) {
      shen_showEmpty(false);
      shen_renderPager();
      return;
    }

    var shen_html = '<div class="shen_search__grid">';
    shen_list.forEach(function (shen_goods) {
      shen_html += shen_cardHtml(shen_goods);
    });
    shen_html += "</div>";

    shen_elBody.innerHTML = shen_html;
    shen_bindImgFallback();
    shen_renderPager();

    console.log("[家居好物][搜索] 本页渲染 " + shen_list.length + " 条结果");
  }

  function shen_search(shen_kw, shen_page) {
    var shen_kwText = String(shen_kw || "").trim();
    if (!shen_kwText) {
      shen_showToast("请输入搜索关键词", "error");
      return;
    }

    shen_state.kw = shen_kwText;
    shen_state.page = Number.isFinite(shen_page) && shen_page > 0 ? shen_page : 1;

    shen_elInput.value = shen_kwText;
    shen_elResultKw.textContent = shen_kwText;
    shen_elDefault.hidden = true;
    shen_elResult.hidden = false;

    shen_addHistory(shen_kwText);
    shen_syncUrl();
    shen_showLoading();

    var shen_reqSeq = ++shen_state.seq;
    var shen_url =
      "/api/goods/search?kw=" +
      encodeURIComponent(shen_kwText) +
      "&page=" + shen_state.page +
      "&size=" + shen_state.size;

    console.log("[家居好物][搜索] 请求搜索：" + shen_url);

    shen_apiGet(shen_url).then(function (shen_res) {
      if (shen_reqSeq !== shen_state.seq) {
        console.log("[家居好物][搜索] 忽略过期响应");
        return;
      }

      if (!shen_res || shen_res.code !== 0 || !shen_res.data) {
        var shen_msg = (shen_res && shen_res.msg) || "搜索失败";
        console.error("[家居好物][搜索] 搜索失败：" + shen_msg, shen_res);
        shen_state.total = 0;
        shen_elCount.textContent = "搜索失败";
        shen_showEmpty(true, shen_msg);
        return;
      }

      shen_state.total = Number(shen_res.data.shen_total) || 0;
      shen_state.page = Number(shen_res.data.shen_page) || 1;
      shen_state.size = Number(shen_res.data.shen_size) || shen_PAGE_SIZE;

      console.log("[家居好物][搜索] 搜索数据：", shen_res.data);

      // 页码超出范围时自动回退到最后一页
      var shen_pageList = shen_res.data.shen_list || [];
      if (!shen_pageList.length && shen_state.total > 0 && shen_state.page > 1) {
        var shen_lastPage = Math.max(1, Math.ceil(shen_state.total / shen_state.size));
        if (shen_state.page !== shen_lastPage) {
          console.log("[家居好物][搜索] 页码超出范围，回退到第 " + shen_lastPage + " 页");
          shen_search(shen_state.kw, shen_lastPage);
          return;
        }
      }

      shen_renderResults(shen_res.data);
    });
  }

  /* ================= 事件绑定 ================= */

  function shen_bindEvents() {
    // 提交搜索
    shen_elForm.addEventListener("submit", function (shen_event) {
      shen_event.preventDefault();
      var shen_kw = shen_elInput.value.trim();
      if (!shen_kw) {
        shen_showToast("请输入搜索关键词", "error");
        console.log("[家居好物][搜索] 关键词为空，忽略提交");
        return;
      }
      shen_search(shen_kw, 1);
    });

    // 历史 / 热门 / 推荐词点击（事件委托）
    document.addEventListener("click", function (shen_event) {
      var shen_chip = shen_event.target.closest(".shen_search__chip");
      if (!shen_chip) return;
      var shen_kw = shen_chip.getAttribute("data-kw") || "";
      if (!shen_kw) return;
      console.log("[家居好物][搜索] 点击关键词：" + shen_kw);
      shen_search(shen_kw, 1);
    });

    // 清空历史
    shen_elClear.addEventListener("click", shen_clearHistory);

    // 分页点击（事件委托）
    shen_elBody.addEventListener("click", function (shen_event) {
      var shen_btn = shen_event.target.closest(".shen_pager__btn");
      if (!shen_btn || shen_btn.disabled) return;
      var shen_page = parseInt(shen_btn.getAttribute("data-page"), 10);
      if (!Number.isFinite(shen_page)) return;
      shen_search(shen_state.kw, shen_page);
      var shen_target = document.querySelector(".shen_search__result-head");
      if (shen_target) {
        window.scrollTo({ top: shen_target.offsetTop - 24, behavior: "smooth" });
      }
      console.log("[家居好物][搜索] 切换分页：" + shen_page);
    });
  }

  /* ================= 初始化 ================= */

  function shen_init() {
    shen_elForm = document.getElementById("shen_search_form");
    shen_elInput = document.getElementById("shen_search_input");
    shen_elDefault = document.getElementById("shen_search_default");
    shen_elResult = document.getElementById("shen_search_result");
    shen_elResultKw = document.getElementById("shen_search_kw");
    shen_elCount = document.getElementById("shen_search_count");
    shen_elBody = document.getElementById("shen_search_body");
    shen_elHistory = document.getElementById("shen_search_history");
    shen_elHot = document.getElementById("shen_search_hot");
    shen_elClear = document.getElementById("shen_search_clear");

    if (!shen_elForm || !shen_elBody) {
      console.error("[家居好物][搜索] 页面结构缺失，初始化终止");
      return;
    }

    shen_bindEvents();
    shen_renderHot();
    shen_renderHistory();

    // 读取 URL 参数自动搜索
    var shen_kw = (shen_getQuery("kw") || "").trim();
    var shen_urlPage = parseInt(shen_getQuery("page"), 10);

    console.log("[家居好物][搜索] 初始化，关键词：" + shen_kw);

    if (shen_kw) {
      shen_search(shen_kw, Number.isFinite(shen_urlPage) && shen_urlPage > 0 ? shen_urlPage : 1);
    } else {
      shen_elInput.focus();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", shen_init);
  } else {
    shen_init();
  }
})(window, document);
