/*
姓名：沈畅 | 学号：24001010931 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
家居好物 - 全部商品列表页脚本（shen_list.js）
功能：分类筛选、当前页排序、分页（无刷新）、加载 / 空状态渲染。
依赖：shen_common.js（shen_apiGet / shen_formatPrice / shen_escapeHtml / shen_getQuery）
*/
(function (window, document) {
  "use strict";

  var shen_FALLBACK_IMG = "./images/banner/shen_banner_01.svg";
  var shen_PAGE_SIZE = 8;

  // 页面状态
  var shen_state = {
    page: 1,
    size: shen_PAGE_SIZE,
    categoryId: "",
    sort: "default",
    total: 0,
    pageList: [], // 当前页原始数据（排序基于它计算，不会破坏原顺序）
    seq: 0 // 请求序号，避免快速切换时旧响应覆盖新数据
  };

  var shen_elBody = null;
  var shen_elCats = null;
  var shen_elCount = null;
  var shen_elSort = null;

  /* ================= 工具 ================= */

  // 图片兜底
  function shen_imgFallback(shen_img) {
    shen_img.onerror = function () {
      shen_img.onerror = null;
      shen_img.src = shen_FALLBACK_IMG;
    };
  }

  // 标签拆分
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

  // 分类 id 规整：非法值统一视为「全部」
  function shen_normalizeCategoryId(shen_value) {
    if (shen_value === null || shen_value === undefined || String(shen_value).trim() === "") return "";
    var shen_id = parseInt(shen_value, 10);
    return Number.isFinite(shen_id) && shen_id > 0 ? String(shen_id) : "";
  }

  // 同步地址栏参数（不刷新页面）
  function shen_syncUrl() {
    var shen_params = new window.URLSearchParams();
    if (shen_state.categoryId) shen_params.set("categoryId", shen_state.categoryId);
    if (shen_state.page > 1) shen_params.set("page", String(shen_state.page));
    var shen_search = shen_params.toString();
    var shen_url = window.location.pathname + (shen_search ? "?" + shen_search : "");
    window.history.replaceState(null, "", shen_url);
    console.log("[家居好物][列表] 地址栏已同步：" + shen_url);
  }

  // 排序（仅对当前页数据做前端排序）
  function shen_applySort(shen_list, shen_sort) {
    var shen_copy = shen_list.slice();
    if (shen_sort === "price-asc") {
      shen_copy.sort(function (shen_a, shen_b) {
        return Number(shen_a.shen_price) - Number(shen_b.shen_price);
      });
    } else if (shen_sort === "price-desc") {
      shen_copy.sort(function (shen_a, shen_b) {
        return Number(shen_b.shen_price) - Number(shen_a.shen_price);
      });
    }
    return shen_copy;
  }

  /* ================= 分类筛选 ================= */

  function shen_renderCats(shen_categories) {
    var shen_html =
      '<span class="shen_filter__chip" data-category-id="">全部</span>';

    shen_categories.forEach(function (shen_cat) {
      shen_html +=
        '<span class="shen_filter__chip" data-category-id="' +
        shen_escapeHtml(shen_cat.shen_id) +
        '">' +
        shen_escapeHtml(shen_cat.shen_name) +
        "</span>";
    });

    shen_elCats.innerHTML = shen_html;
    shen_markActiveCat();
    console.log("[家居好物][列表] 分类渲染完成，共 " + shen_categories.length + " 个分类");
  }

  function shen_markActiveCat() {
    var shen_chips = shen_elCats.querySelectorAll(".shen_filter__chip");
    for (var shen_i = 0; shen_i < shen_chips.length; shen_i++) {
      var shen_chipId = shen_chips[shen_i].getAttribute("data-category-id") || "";
      if (shen_chipId === shen_state.categoryId) {
        shen_chips[shen_i].classList.add("shen_filter__chip--active");
      } else {
        shen_chips[shen_i].classList.remove("shen_filter__chip--active");
      }
    }
  }

  function shen_loadCategories() {
    return shen_apiGet("/api/category/list").then(function (shen_res) {
      if (!shen_res || shen_res.code !== 0) {
        console.error("[家居好物][列表] 分类加载失败：" + (shen_res && shen_res.msg));
        return;
      }
      var shen_data = shen_res.data;
      var shen_categories = Array.isArray(shen_data) ? shen_data : (shen_data && shen_data.shen_list) || [];
      console.log("[家居好物][列表] 分类数据：", shen_categories);
      shen_renderCats(shen_categories);
    });
  }

  /* ================= 商品列表 ================= */

  function shen_showLoading() {
    shen_elBody.innerHTML =
      '<div class="shen_loading"><span class="shen_loading__spinner"></span><span>正在加载商品…</span></div>';
    shen_elCount.textContent = "正在加载商品…";
  }

  function shen_showEmpty(shen_title, shen_desc, shen_isError) {
    shen_elBody.innerHTML =
      '<div class="shen_empty">' +
      '<i class="' + (shen_isError ? "iconfont icon-tongzhi" : "ri-inbox-line") + '"></i>' +
      '<p class="shen_empty__title">' + shen_escapeHtml(shen_title) + "</p>" +
      '<p class="shen_empty__desc">' + shen_escapeHtml(shen_desc) + "</p>" +
      '<div class="shen_list__empty-actions">' +
      '<a class="shen_btn shen_btn--ghost shen_btn--sm" href="./index.html">去首页看看</a>' +
      "</div>" +
      "</div>";
  }

  function shen_cardHtml(shen_goods) {
    var shen_tags = shen_splitTags(shen_goods.shen_tags)
      .map(function (shen_tag) {
        return '<span class="shen_goods__tag">' + shen_escapeHtml(shen_tag) + "</span>";
      })
      .join("");

    var shen_cover = shen_goods.shen_cover || shen_FALLBACK_IMG;
    var shen_stock = Number(shen_goods.shen_stock) || 0;
    var shen_stockClass = shen_stock <= 10 ? "shen_list__stock shen_list__stock--low" : "shen_list__stock";

    return (
      '<a class="shen_goods" href="./detail.html?id=' + encodeURIComponent(shen_goods.shen_id) + '">' +
      '<span class="shen_goods__cover">' +
      '<img src="' + shen_escapeHtml(shen_cover) + '" alt="' + shen_escapeHtml(shen_goods.shen_title) + '" loading="lazy">' +
      "</span>" +
      '<div class="shen_goods__body">' +
      '<h3 class="shen_goods__title">' + shen_escapeHtml(shen_goods.shen_title) + "</h3>" +
      (shen_tags ? '<div class="shen_list__tags">' + shen_tags + "</div>" : "") +
      '<p class="shen_list__meta">' +
      '<span><i class="iconfont icon-shoucang "></i> ' + shen_escapeHtml(shen_goods.shen_category_name || "未分类") + "</span>" +
      '<span><i class="ri-leaf-line"></i> ' + shen_escapeHtml(shen_goods.shen_material || "混搭材质") + "</span>" +
      "</p>" +
      '<div class="shen_goods__meta">' +
      '<span class="shen_goods__price-wrap">' +
      '<span class="shen_goods__price">' + shen_formatPrice(shen_goods.shen_price) + "</span>" +
      '<span class="shen_goods__member">会员价</span>' +
      "</span>" +
      '<span class="' + shen_stockClass + '">库存 ' + shen_stock + "</span>" +
      "</div>" +
      "</div>" +
      "</a>"
    );
  }

  function shen_renderGoods() {
    var shen_list = shen_applySort(shen_state.pageList, shen_state.sort);

    var shen_html = '<div class="shen_list__grid">';
    shen_list.forEach(function (shen_goods) {
      shen_html += shen_cardHtml(shen_goods);
    });
    shen_html += "</div>";

    shen_elBody.innerHTML = shen_html;
    shen_bindImgFallback();
    shen_elCount.innerHTML = "共 <strong>" + shen_state.total + "</strong> 件商品";

    console.log("[家居好物][列表] 本页渲染 " + shen_list.length + " 件，排序：" + shen_state.sort);
  }

  // 绑定图片兜底
  function shen_bindImgFallback() {
    var shen_imgs = shen_elBody.querySelectorAll(".shen_goods__cover img");
    for (var shen_i = 0; shen_i < shen_imgs.length; shen_i++) {
      shen_imgFallback(shen_imgs[shen_i]);
    }
  }

  /* ================= 分页 ================= */

  // 生成页码序列（当前页居中，最多 7 个）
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
    var shen_pages = Math.max(1, Math.ceil(shen_state.total / shen_state.size));
    if (shen_state.total === 0) {
      var shen_old = shen_elBody.querySelector(".shen_pager");
      if (shen_old) shen_old.remove();
      return;
    }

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

    var shen_oldPager = shen_elBody.querySelector(".shen_pager");
    if (shen_oldPager) shen_oldPager.remove();
    shen_elBody.insertAdjacentHTML("beforeend", shen_html);
  }

  /* ================= 数据请求 ================= */

  function shen_loadGoods() {
    var shen_reqSeq = ++shen_state.seq;
    shen_showLoading();

    var shen_url =
      "/api/goods/list?page=" + shen_state.page +
      "&size=" + shen_state.size +
      "&categoryId=" + encodeURIComponent(shen_state.categoryId);

    console.log("[家居好物][列表] 请求商品：" + shen_url);

    shen_apiGet(shen_url).then(function (shen_res) {
      if (shen_reqSeq !== shen_state.seq) {
        console.log("[家居好物][列表] 忽略过期响应");
        return;
      }

      if (!shen_res || shen_res.code !== 0 || !shen_res.data) {
        var shen_msg = (shen_res && shen_res.msg) || "商品加载失败";
        console.error("[家居好物][列表] 商品加载失败：" + shen_msg, shen_res);
        shen_elCount.textContent = "商品加载失败";
        shen_showEmpty("商品加载失败", shen_msg, true);
        return;
      }

      shen_state.total = Number(shen_res.data.shen_total) || 0;
      shen_state.page = Number(shen_res.data.shen_page) || 1;
      shen_state.size = Number(shen_res.data.shen_size) || shen_PAGE_SIZE;
      shen_state.pageList = shen_res.data.shen_list || [];

      console.log("[家居好物][列表] 商品数据：", shen_res.data);

      // 页码超出范围（如分类切换后）时自动回退到最后一页
      if (!shen_state.pageList.length && shen_state.total > 0 && shen_state.page > 1) {
        var shen_lastPage = Math.max(1, Math.ceil(shen_state.total / shen_state.size));
        if (shen_state.page !== shen_lastPage) {
          console.log("[家居好物][列表] 页码超出范围，回退到第 " + shen_lastPage + " 页");
          shen_state.page = shen_lastPage;
          shen_syncUrl();
          shen_loadGoods();
          return;
        }
      }

      if (!shen_state.pageList.length) {
        var shen_emptyTitle = shen_state.categoryId ? "该分类下暂无商品" : "暂无商品";
        shen_elCount.innerHTML = "共 <strong>0</strong> 件商品";
        shen_showEmpty(shen_emptyTitle, "换个分类看看，或返回首页浏览精选好物。", false);
        shen_renderPager();
        return;
      }

      shen_renderGoods();
      shen_renderPager();
      shen_syncUrl();
    });
  }

  // 切换分页
  function shen_goPage(shen_page) {
    var shen_pages = Math.max(1, Math.ceil(shen_state.total / shen_state.size));
    if (shen_page < 1 || shen_page > shen_pages || shen_page === shen_state.page) return;
    shen_state.page = shen_page;
    shen_syncUrl();
    shen_loadGoods();
    var shen_target = document.querySelector(".shen_filter");
    if (shen_target) {
      window.scrollTo({ top: shen_target.offsetTop - 24, behavior: "smooth" });
    }
    console.log("[家居好物][列表] 切换分页：" + shen_page);
  }

  /* ================= 事件绑定 ================= */

  function shen_bindEvents() {
    // 分类点击（事件委托）
    shen_elCats.addEventListener("click", function (shen_event) {
      var shen_chip = shen_event.target.closest(".shen_filter__chip");
      if (!shen_chip) return;

      var shen_nextCategory = shen_chip.getAttribute("data-category-id") || "";
      if (shen_nextCategory === shen_state.categoryId) return;

      shen_state.categoryId = shen_nextCategory;
      shen_state.page = 1;
      shen_markActiveCat();
      shen_syncUrl();
      shen_loadGoods();
      console.log("[家居好物][列表] 切换分类：" + (shen_nextCategory || "全部"));
    });

    // 排序切换（对当前页数据前端排序）
    shen_elSort.addEventListener("change", function () {
      shen_state.sort = shen_elSort.value;
      console.log("[家居好物][列表] 排序方式：" + shen_state.sort);
      if (shen_state.pageList.length) {
        shen_renderGoods();
        shen_renderPager();
      }
    });

    // 分页点击（事件委托）
    shen_elBody.addEventListener("click", function (shen_event) {
      var shen_btn = shen_event.target.closest(".shen_pager__btn");
      if (!shen_btn || shen_btn.disabled) return;
      var shen_page = parseInt(shen_btn.getAttribute("data-page"), 10);
      if (!Number.isFinite(shen_page)) return;
      shen_goPage(shen_page);
    });
  }

  /* ================= 初始化 ================= */

  function shen_init() {
    shen_elBody = document.getElementById("shen_list_body");
    shen_elCats = document.getElementById("shen_list_cats");
    shen_elCount = document.getElementById("shen_list_count");
    shen_elSort = document.getElementById("shen_list_sort");

    if (!shen_elBody || !shen_elCats || !shen_elCount || !shen_elSort) {
      console.error("[家居好物][列表] 页面结构缺失，初始化终止");
      return;
    }

    // 读取 URL 参数初始化
    shen_state.categoryId = shen_normalizeCategoryId(shen_getQuery("categoryId"));
    var shen_urlPage = parseInt(shen_getQuery("page"), 10);
    shen_state.page = Number.isFinite(shen_urlPage) && shen_urlPage > 0 ? shen_urlPage : 1;

    console.log("[家居好物][列表] 初始化：", shen_state);

    shen_bindEvents();
    shen_loadCategories();
    shen_loadGoods();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", shen_init);
  } else {
    shen_init();
  }
})(window, document);
