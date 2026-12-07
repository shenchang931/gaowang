/*
姓名：沈畅 | 学号：24001010931 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
家居好物 - 首页脚本（shen_index.js）
功能：Hero Swiper 自动轮播（箭头 + 圆点）、分类快捷入口、精选好物分类 tab、
      搜索跳转、导航滚动阴影、Hero 区域 canvas 粒子背景。
依赖：shen_common.js（shen_apiGet / shen_escapeHtml / shen_formatPrice）
*/
(function (window, document) {
  "use strict";

  /* ---------------- 页面状态 ---------------- */
  var shen_state = {
    shen_categoryId: 0,
    shen_categoryName: "全部",
    shen_categories: []
  };

  // 商品请求序号：避免快速切换 tab 时旧响应覆盖新结果
  var shen_goodsRequestId = 0;

  var shen_projectInfo = {
    shen_name: "沈畅",
    shen_studentId: "24001010931",
    shen_projectName: "家居好物",
    shen_category: "自选"
  };

  /* ================= 工具方法 ================= */

  function shen_toText(shen_value) {
    if (typeof window.shen_escapeHtml === "function") {
      return window.shen_escapeHtml(shen_value);
    }
    if (shen_value === null || shen_value === undefined) return "";
    return String(shen_value).replace(/[&<>"']/g, function (shen_char) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      }[shen_char];
    });
  }

  function shen_priceText(shen_value) {
    if (typeof window.shen_formatPrice === "function") {
      return window.shen_formatPrice(shen_value);
    }
    var shen_num = Number(shen_value);
    if (!isFinite(shen_num)) shen_num = 0;
    return "¥" + shen_num.toFixed(2);
  }

  // 标签拆分：兼容英文逗号、中文逗号、顿号与空格
  function shen_splitTags(shen_tagsRaw, shen_fallback) {
    var shen_result = [];
    var shen_parts = String(shen_tagsRaw || "").split(/[,，、\s]+/);
    for (var shen_i = 0; shen_i < shen_parts.length; shen_i++) {
      var shen_tag = shen_parts[shen_i].trim();
      if (!shen_tag) continue;
      if (shen_result.indexOf(shen_tag) === -1) shen_result.push(shen_tag);
      if (shen_result.length >= 2) break;
    }
    if (!shen_result.length && shen_fallback) shen_result.push(shen_fallback);
    return shen_result;
  }

  // 分类名 → 本地已下载图标
  function shen_categoryIcon(shen_name) {
    var shen_text = String(shen_name || "");
    if (/收纳|整理/.test(shen_text)) return "ri-archive-line";
    if (/客厅|沙发/.test(shen_text)) return "ri-sofa-line";
    if (/卧室|床/.test(shen_text)) return "ri-home-heart-line";
    if (/灯|照明/.test(shen_text)) return "ri-lightbulb-flash-line";
    if (/软装|布艺|装饰/.test(shen_text)) return "ri-palette-line";
    if (/餐厨|厨房|餐具/.test(shen_text)) return "ri-store-3-line";
    if (/绿植|花艺|植物/.test(shen_text)) return "ri-leaf-line";
    if (/智能/.test(shen_text)) return "ri-robot-2-line";
    return "ri-home-4-line";
  }

  /* ================= 导航滚动阴影 ================= */

  function shen_initHeaderScroll() {
    var shen_header = document.querySelector(".shen_ikea-header");
    if (!shen_header) return;

    function shen_toggleHeader() {
      var shen_top = window.pageYOffset || document.documentElement.scrollTop || 0;
      if (shen_top > 8) {
        shen_header.classList.add("shen_header--scrolled");
      } else {
        shen_header.classList.remove("shen_header--scrolled");
      }
    }

    window.addEventListener("scroll", shen_toggleHeader, { passive: true });
    shen_toggleHeader();
    console.log("[家居好物] 首页导航滚动阴影已启动");
  }

  /* ================= Hero 轮播 ================= */

  function shen_initHero() {
    var shen_box = document.querySelector(".shen_hero__swiper");
    if (!shen_box) return;

    if (typeof window.Swiper !== "function") {
      console.error("[家居好物] Swiper 库未加载，Hero 轮播无法启动");
      return;
    }

    new window.Swiper(shen_box, {
      loop: true,
      speed: 750,
      grabCursor: true,
      autoplay: {
        delay: 5000,
        disableOnInteraction: false,
        pauseOnMouseEnter: true
      },
      navigation: {
        prevEl: ".shen_hero__arrow--prev",
        nextEl: ".shen_hero__arrow--next"
      },
      pagination: {
        el: ".shen_hero__pagination",
        clickable: true
      },
      keyboard: {
        enabled: true
      },
      a11y: {
        prevSlideMessage: "上一张",
        nextSlideMessage: "下一张",
        paginationBulletMessage: "前往第 {{index}} 张"
      }
    });

    console.log("[家居好物] Hero 轮播已启动（5s 自动播放 + 圆点 / 箭头）");
  }

  /* ================= Hero canvas 粒子背景 ================= */

  function shen_initCanvas() {
    var shen_canvas = document.getElementById("shen_canvas");
    var shen_hero = document.querySelector(".shen_hero");
    if (!shen_canvas || !shen_hero || !shen_canvas.getContext) return;

    var shen_ctx = shen_canvas.getContext("2d");
    var shen_dpr = 1;
    var shen_width = 0;
    var shen_height = 0;
    var shen_dots = [];
    var shen_rafId = 0;
    var shen_resizeTimer = 0;
    var shen_linkDistance = 118;

    function shen_seedDots() {
      var shen_total = Math.round((shen_width * shen_height) / 26000);
      shen_total = Math.max(24, Math.min(64, shen_total));
      shen_dots = [];
      for (var shen_i = 0; shen_i < shen_total; shen_i++) {
        shen_dots.push({
          shen_x: Math.random() * shen_width,
          shen_y: Math.random() * shen_height,
          shen_vx: (Math.random() - 0.5) * 0.22,
          shen_vy: (Math.random() - 0.5) * 0.22,
          shen_r: Math.random() * 1.5 + 0.9
        });
      }
    }

    // 只用 Hero 的尺寸绘制，DPR 适配高分屏
    function shen_resize() {
      var shen_rect = shen_hero.getBoundingClientRect();
      shen_width = Math.max(1, shen_rect.width);
      shen_height = Math.max(1, shen_rect.height);
      shen_dpr = Math.min(window.devicePixelRatio || 1, 2);
      shen_canvas.width = Math.round(shen_width * shen_dpr);
      shen_canvas.height = Math.round(shen_height * shen_dpr);
      shen_ctx.setTransform(shen_dpr, 0, 0, shen_dpr, 0, 0);
      shen_seedDots();
    }

    function shen_render() {
      shen_ctx.clearRect(0, 0, shen_width, shen_height);

      var shen_i;
      var shen_j;
      var shen_dot;
      var shen_other;
      var shen_dx;
      var shen_dy;
      var shen_dist;

      for (shen_i = 0; shen_i < shen_dots.length; shen_i++) {
        shen_dot = shen_dots[shen_i];
        shen_dot.shen_x += shen_dot.shen_vx;
        shen_dot.shen_y += shen_dot.shen_vy;

        if (shen_dot.shen_x < -20) shen_dot.shen_x = shen_width + 20;
        if (shen_dot.shen_x > shen_width + 20) shen_dot.shen_x = -20;
        if (shen_dot.shen_y < -20) shen_dot.shen_y = shen_height + 20;
        if (shen_dot.shen_y > shen_height + 20) shen_dot.shen_y = -20;
      }

      // 连线：低透明度，不干扰图片与文字
      shen_ctx.lineWidth = 0.7;
      for (shen_i = 0; shen_i < shen_dots.length; shen_i++) {
        shen_dot = shen_dots[shen_i];
        for (shen_j = shen_i + 1; shen_j < shen_dots.length; shen_j++) {
          shen_other = shen_dots[shen_j];
          shen_dx = shen_dot.shen_x - shen_other.shen_x;
          shen_dy = shen_dot.shen_y - shen_other.shen_y;
          shen_dist = Math.sqrt(shen_dx * shen_dx + shen_dy * shen_dy);
          if (shen_dist < shen_linkDistance) {
            shen_ctx.strokeStyle =
              "rgba(138, 113, 88, " + (0.14 * (1 - shen_dist / shen_linkDistance)).toFixed(3) + ")";
            shen_ctx.beginPath();
            shen_ctx.moveTo(shen_dot.shen_x, shen_dot.shen_y);
            shen_ctx.lineTo(shen_other.shen_x, shen_other.shen_y);
            shen_ctx.stroke();
          }
        }
      }

      shen_ctx.fillStyle = "rgba(47, 42, 37, 0.22)";
      for (shen_i = 0; shen_i < shen_dots.length; shen_i++) {
        shen_dot = shen_dots[shen_i];
        shen_ctx.beginPath();
        shen_ctx.arc(shen_dot.shen_x, shen_dot.shen_y, shen_dot.shen_r, 0, Math.PI * 2);
        shen_ctx.fill();
      }
    }

    function shen_loop() {
      if (document.hidden) {
        shen_rafId = 0;
        return;
      }
      shen_render();
      shen_rafId = window.requestAnimationFrame(shen_loop);
    }

    function shen_startLoop() {
      if (shen_rafId) return;
      shen_rafId = window.requestAnimationFrame(shen_loop);
    }

    window.addEventListener(
      "resize",
      function () {
        if (shen_resizeTimer) window.clearTimeout(shen_resizeTimer);
        shen_resizeTimer = window.setTimeout(shen_resize, 160);
      },
      { passive: true }
    );

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        window.cancelAnimationFrame(shen_rafId);
        shen_rafId = 0;
        console.log("[家居好物] 页面隐藏，Hero 粒子动画已暂停");
      } else {
        shen_startLoop();
        console.log("[家居好物] 页面可见，Hero 粒子动画已恢复");
      }
    });

    shen_resize();
    shen_startLoop();
    console.log("[家居好物] Hero 区域 canvas 粒子背景已启动");
  }

  /* ================= 分类快捷入口 ================= */

  function shen_emptyHtml(shen_title, shen_desc) {
    return (
      '<div class="shen_empty">' +
      '<i class="ri-inbox-2-line"></i>' +
      '<p class="shen_empty__title">' + shen_toText(shen_title) + "</p>" +
      '<p class="shen_empty__desc">' + shen_toText(shen_desc) + "</p>" +
      "</div>"
    );
  }

  function shen_renderCategoryCards(shen_list) {
    var shen_box = document.getElementById("shen_cat_grid");
    if (!shen_box) return;

    if (!shen_list.length) {
      shen_box.innerHTML = shen_emptyHtml("暂无分类", "请稍后刷新页面重试");
      return;
    }

    var shen_html = "";
    var shen_max = Math.min(shen_list.length, 8);

    for (var shen_i = 0; shen_i < shen_max; shen_i++) {
      var shen_item = shen_list[shen_i] || {};
      var shen_id = Number(shen_item.shen_id);
      var shen_name = shen_item.shen_name || "";
      if (!shen_id || !shen_name) continue;

      shen_html +=
        '<a class="shen_cat-card" href="./list.html?categoryId=' + encodeURIComponent(shen_id) + '">' +
        '<span class="shen_cat-card__icon"><i class="' + shen_categoryIcon(shen_name) + '"></i></span>' +
        '<span class="shen_cat-card__name">' + shen_toText(shen_name) + "</span>" +
        '<span class="shen_cat-card__go">去看看 <i class="ri-arrow-right-line"></i></span>' +
        "</a>";
    }

    shen_box.innerHTML = shen_html;
    console.log("[家居好物] 分类快捷入口已渲染：", shen_max, "个");
  }

  /* ================= 精选好物分类 tab ================= */

  function shen_renderTabs(shen_list) {
    var shen_box = document.getElementById("shen_category_tabs");
    if (!shen_box) return;

    var shen_html =
      '<button class="shen_featured__tab shen_featured__tab--active" type="button" data-category="0" role="tab" aria-selected="true">全部</button>';

    var shen_max = Math.min(shen_list.length, 5);
    for (var shen_i = 0; shen_i < shen_max; shen_i++) {
      var shen_item = shen_list[shen_i] || {};
      var shen_id = Number(shen_item.shen_id);
      var shen_name = shen_item.shen_name || "";
      if (!shen_id || !shen_name) continue;

      shen_html +=
        '<button class="shen_featured__tab" type="button" data-category="' + shen_id +
        '" role="tab" aria-selected="false">' + shen_toText(shen_name) + "</button>";
    }

    shen_box.innerHTML = shen_html;
    shen_setActiveTab(shen_state.shen_categoryId);
  }

  function shen_setActiveTab(shen_targetId) {
    var shen_tabs = document.querySelectorAll("#shen_category_tabs .shen_featured__tab");
    for (var shen_i = 0; shen_i < shen_tabs.length; shen_i++) {
      var shen_id = Number(shen_tabs[shen_i].getAttribute("data-category")) || 0;
      var shen_active = shen_id === shen_targetId;
      if (shen_active) {
        shen_tabs[shen_i].classList.add("shen_featured__tab--active");
      } else {
        shen_tabs[shen_i].classList.remove("shen_featured__tab--active");
      }
      shen_tabs[shen_i].setAttribute("aria-selected", shen_active ? "true" : "false");
    }
  }

  function shen_loadCategories() {
    if (typeof window.shen_apiGet !== "function") {
      console.error("[家居好物] shen_apiGet 不可用，无法请求分类");
      shen_renderCategoryCards([]);
      return;
    }

    window.shen_apiGet("/api/category/list").then(function (shen_res) {
      if (!shen_res || shen_res.code !== 0 || !Array.isArray(shen_res.data)) {
        console.error("[家居好物] 分类加载失败：", shen_res);
        shen_renderCategoryCards([]);
        return;
      }

      shen_state.shen_categories = shen_res.data;
      console.log("[家居好物] 分类列表：", shen_res.data);
      shen_renderCategoryCards(shen_res.data);
      shen_renderTabs(shen_res.data);
    });
  }

  /* ================= 精选好物商品 ================= */

  function shen_setHint(shen_text) {
    var shen_hint = document.getElementById("shen_goods_hint");
    if (shen_hint) shen_hint.textContent = shen_text || "";
  }

  function shen_buildGoodsCard(shen_item) {
    var shen_source = shen_item || {};
    var shen_id = Number(shen_source.shen_id) || 0;
    var shen_title = shen_source.shen_title || "未命名好物";
    var shen_cover = shen_source.shen_cover || "./images/banner/shen_banner_01.svg";
    var shen_category = shen_source.shen_category_name || "家居好物";
    var shen_tags = shen_splitTags(shen_source.shen_tags, shen_category);

    var shen_tagHtml = "";
    for (var shen_i = 0; shen_i < shen_tags.length; shen_i++) {
      var shen_tagClass = "shen_pcard__tag";
      if (/热|爆|推荐|人气/.test(shen_tags[shen_i])) {
        shen_tagClass += " shen_pcard__tag--hot";
      }
      shen_tagHtml +=
        '<span class="' + shen_tagClass + '">' + shen_toText(shen_tags[shen_i]) + "</span>";
    }

    return (
      '<a class="shen_pcard" href="./detail.html?id=' + encodeURIComponent(shen_id) + '">' +
      '<span class="shen_pcard__cover">' +
      '<img src="' + shen_toText(shen_cover) + '" alt="' + shen_toText(shen_title) +
      '" loading="lazy" onerror="this.onerror=null;this.src=\'./images/banner/shen_banner_01.svg\';">' +
      '<span class="shen_pcard__badges">' + shen_tagHtml + "</span>" +
      "</span>" +
      '<span class="shen_pcard__cat">' + shen_toText(shen_category) + "</span>" +
      '<span class="shen_pcard__title">' + shen_toText(shen_title) + "</span>" +
      '<span class="shen_pcard__price">' + shen_priceText(shen_source.shen_price) + "</span>" +
      "</a>"
    );
  }

  function shen_loadGoods(shen_categoryId) {
    var shen_wrap = document.getElementById("shen_goods_wrap");
    if (!shen_wrap) return;

    if (typeof window.shen_apiGet !== "function") {
      console.error("[家居好物] shen_apiGet 不可用，无法请求商品");
      shen_wrap.innerHTML = shen_emptyHtml("加载失败", "接口脚本未就绪，请刷新页面重试");
      shen_setHint("加载失败");
      return;
    }

    var shen_url = "/api/goods/list?page=1&size=8";
    if (shen_categoryId > 0) shen_url += "&categoryId=" + shen_categoryId;

    var shen_requestId = ++shen_goodsRequestId;

    shen_wrap.innerHTML =
      '<div class="shen_loading"><span class="shen_loading__spinner"></span>正在加载好物…</div>';
    shen_setHint("加载中…");

    window.shen_apiGet(shen_url).then(function (shen_res) {
      if (shen_requestId !== shen_goodsRequestId) return;

      if (!shen_res || shen_res.code !== 0 || !shen_res.data) {
        console.error("[家居好物] 商品列表加载失败：", shen_res);
        shen_wrap.innerHTML = shen_emptyHtml(
          "加载失败",
          (shen_res && shen_res.msg) || "网络异常，请稍后再试"
        );
        shen_setHint("加载失败");
        return;
      }

      var shen_data = shen_res.data;
      console.log("[家居好物] 商品列表（categoryId=" + shen_categoryId + "）：", shen_data);

      var shen_list = Array.isArray(shen_data.shen_list) ? shen_data.shen_list : [];
      var shen_total = Number(shen_data.shen_total);
      if (!isFinite(shen_total) || shen_total < 0) shen_total = shen_list.length;

      shen_setHint(shen_state.shen_categoryName + " · 共 " + shen_total + " 件");

      if (!shen_list.length) {
        shen_wrap.innerHTML = shen_emptyHtml("暂无商品", "该分类下还没有上架的好物，去其他分类看看吧");
        return;
      }

      var shen_html = "";
      for (var shen_i = 0; shen_i < shen_list.length; shen_i++) {
        shen_html += shen_buildGoodsCard(shen_list[shen_i]);
      }
      shen_wrap.innerHTML = shen_html;
    });
  }

  // 分类 tab 点击（事件委托，兼容动态渲染）
  function shen_initTabs() {
    var shen_box = document.getElementById("shen_category_tabs");
    if (!shen_box) return;

    shen_box.addEventListener("click", function (shen_event) {
      var shen_target = shen_event.target;
      while (
        shen_target &&
        shen_target !== shen_box &&
        !shen_target.classList.contains("shen_featured__tab")
      ) {
        shen_target = shen_target.parentNode;
      }
      if (!shen_target || shen_target === shen_box) return;

      var shen_categoryId = parseInt(shen_target.getAttribute("data-category"), 10);
      if (!isFinite(shen_categoryId)) shen_categoryId = 0;
      if (shen_categoryId === shen_state.shen_categoryId) return;

      shen_state.shen_categoryId = shen_categoryId;
      shen_state.shen_categoryName = (shen_target.textContent || "全部").trim();

      shen_setActiveTab(shen_categoryId);
      console.log(
        "[家居好物] 切换精选分类：" + shen_state.shen_categoryName + "（id=" + shen_categoryId + "）"
      );
      shen_loadGoods(shen_categoryId);
    });
  }

  /* ================= 搜索跳转 ================= */

  function shen_initSearch() {
    var shen_form = document.getElementById("shen_search_form");
    var shen_input = document.getElementById("shen_search_input");
    if (!shen_form || !shen_input) return;

    shen_form.addEventListener("submit", function (shen_event) {
      shen_event.preventDefault();
      var shen_kw = String(shen_input.value || "").trim();
      var shen_target = "./search.html";
      if (shen_kw) shen_target += "?kw=" + encodeURIComponent(shen_kw);
      console.log("[家居好物] 搜索跳转：" + shen_target);
      window.location.href = shen_target;
    });

    console.log("[家居好物] 搜索框已绑定回车跳转");
  }

  /* ================= 初始化 ================= */

  function shen_init() {
    console.log("[家居好物] 首页（宜家式版式）初始化：", shen_projectInfo);
    shen_initHeaderScroll();
    shen_initHero();
    shen_initCanvas();
    shen_initTabs();
    shen_initSearch();
    shen_loadCategories();
    shen_loadGoods(0);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", shen_init);
  } else {
    shen_init();
  }
})(window, document);
