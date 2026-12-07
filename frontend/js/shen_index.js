/*
姓名：沈畅 | 学号：24001010931 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
家居好物 - 首页脚本（shen_index.js）
功能：Swiper 轮播、分类 tab 数据驱动、商品列表渲染、页头吸顶监听、canvas 粒子连线背景。
依赖：shen_common.js（shen_apiGet / shen_escapeHtml / shen_formatPrice）
*/
(function (window, document) {
  "use strict";

  /* ---------------- 页面状态 ---------------- */
  var shen_state = {
    shen_categoryId: 0,
    shen_categoryName: "全部"
  };

  // 商品请求序号：防止快速切换分类时旧响应覆盖新结果
  var shen_goodsRequestId = 0;

  var shen_projectInfo = {
    shen_name: "沈畅",
    shen_studentId: "24001010931",
    shen_projectName: "家居好物",
    shen_category: "自选"
  };

  /* ================= 工具方法 ================= */

  // 文本转义（优先复用公共脚本）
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

  // 价格格式化（优先复用公共脚本）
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
      if (shen_result.length >= 3) break;
    }
    if (!shen_result.length && shen_fallback) shen_result.push(shen_fallback);
    return shen_result;
  }

  /* ================= 页头吸顶样式 ================= */

  function shen_initHeaderScroll() {
    var shen_header = document.querySelector(".shen_header");
    if (!shen_header) return;

    function shen_toggleHeader() {
      var shen_top = window.pageYOffset || document.documentElement.scrollTop || 0;
      if (shen_top > 12) {
        shen_header.classList.add("shen_header--scrolled");
      } else {
        shen_header.classList.remove("shen_header--scrolled");
      }
    }

    window.addEventListener("scroll", shen_toggleHeader, { passive: true });
    shen_toggleHeader();
    console.log("[家居好物] 页头滚动监听已启动");
  }

  /* ================= Swiper 轮播 ================= */

  function shen_initBanner() {
    var shen_box = document.querySelector(".shen_banner__swiper");
    if (!shen_box) return;

    if (typeof window.Swiper !== "function") {
      console.error("[家居好物] Swiper 库未加载，轮播无法启动");
      return;
    }

    new window.Swiper(shen_box, {
      loop: true,
      speed: 750,
      grabCursor: true,
      autoplay: {
        delay: 4200,
        disableOnInteraction: false,
        pauseOnMouseEnter: true
      },
      pagination: {
        el: ".shen_banner__pagination",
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

    console.log("[家居好物] 首页轮播已启动（自动播放 + 可点击指示点）");
  }

  /* ================= Canvas 粒子连线背景 ================= */

  function shen_initCanvas() {
    var shen_canvas = document.getElementById("shen_canvas");
    if (!shen_canvas || !shen_canvas.getContext) return;

    var shen_ctx = shen_canvas.getContext("2d");
    var shen_dpr = 1;
    var shen_width = 0;
    var shen_height = 0;
    var shen_dots = [];
    var shen_rafId = 0;
    var shen_resizeTimer = 0;
    var shen_linkDistance = 124;
    var shen_pointer = { shen_x: -9999, shen_y: -9999 };

    function shen_seedDots() {
      var shen_total = Math.round((shen_width * shen_height) / 28000);
      shen_total = Math.max(30, Math.min(80, shen_total));
      shen_dots = [];
      for (var shen_i = 0; shen_i < shen_total; shen_i++) {
        shen_dots.push({
          shen_x: Math.random() * shen_width,
          shen_y: Math.random() * shen_height,
          shen_vx: (Math.random() - 0.5) * 0.26,
          shen_vy: (Math.random() - 0.5) * 0.26,
          shen_r: Math.random() * 1.6 + 1
        });
      }
    }

    // 适配设备像素比，避免高分屏模糊
    function shen_resize() {
      shen_dpr = Math.min(window.devicePixelRatio || 1, 2);
      shen_width = window.innerWidth;
      shen_height = window.innerHeight;
      shen_canvas.width = Math.round(shen_width * shen_dpr);
      shen_canvas.height = Math.round(shen_height * shen_dpr);
      shen_canvas.style.width = shen_width + "px";
      shen_canvas.style.height = shen_height + "px";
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

      // 1. 位置更新：鼠标附近轻微避让 + 匀速漂移 + 边界回绕
      for (shen_i = 0; shen_i < shen_dots.length; shen_i++) {
        shen_dot = shen_dots[shen_i];

        shen_dx = shen_dot.shen_x - shen_pointer.shen_x;
        shen_dy = shen_dot.shen_y - shen_pointer.shen_y;
        shen_dist = Math.sqrt(shen_dx * shen_dx + shen_dy * shen_dy);
        if (shen_dist < 150 && shen_dist > 0.1) {
          shen_dot.shen_x += (shen_dx / shen_dist) * 0.55;
          shen_dot.shen_y += (shen_dy / shen_dist) * 0.55;
        }

        shen_dot.shen_x += shen_dot.shen_vx;
        shen_dot.shen_y += shen_dot.shen_vy;

        if (shen_dot.shen_x < -24) shen_dot.shen_x = shen_width + 24;
        if (shen_dot.shen_x > shen_width + 24) shen_dot.shen_x = -24;
        if (shen_dot.shen_y < -24) shen_dot.shen_y = shen_height + 24;
        if (shen_dot.shen_y > shen_height + 24) shen_dot.shen_y = -24;
      }

      // 2. 连线：仅对距离阈值内的点绘制
      shen_ctx.lineWidth = 0.8;
      for (shen_i = 0; shen_i < shen_dots.length; shen_i++) {
        shen_dot = shen_dots[shen_i];
        for (shen_j = shen_i + 1; shen_j < shen_dots.length; shen_j++) {
          shen_other = shen_dots[shen_j];
          shen_dx = shen_dot.shen_x - shen_other.shen_x;
          shen_dy = shen_dot.shen_y - shen_other.shen_y;
          shen_dist = Math.sqrt(shen_dx * shen_dx + shen_dy * shen_dy);
          if (shen_dist < shen_linkDistance) {
            shen_ctx.strokeStyle =
              "rgba(138, 113, 88, " + (0.16 * (1 - shen_dist / shen_linkDistance)).toFixed(3) + ")";
            shen_ctx.beginPath();
            shen_ctx.moveTo(shen_dot.shen_x, shen_dot.shen_y);
            shen_ctx.lineTo(shen_other.shen_x, shen_other.shen_y);
            shen_ctx.stroke();
          }
        }
      }

      // 3. 圆点
      shen_ctx.fillStyle = "rgba(154, 127, 98, 0.44)";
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

    window.addEventListener(
      "mousemove",
      function (shen_event) {
        shen_pointer.shen_x = shen_event.clientX;
        shen_pointer.shen_y = shen_event.clientY;
      },
      { passive: true }
    );

    window.addEventListener("mouseout", function (shen_event) {
      // 仅在鼠标真正离开窗口时复位，避免鼠标在页面内移动时频繁触发
      if (shen_event && shen_event.relatedTarget) return;
      shen_pointer.shen_x = -9999;
      shen_pointer.shen_y = -9999;
    });

    // 页面隐藏时暂停动画，回到页面再恢复
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        window.cancelAnimationFrame(shen_rafId);
        shen_rafId = 0;
        console.log("[家居好物] 页面隐藏，粒子动画已暂停");
      } else {
        shen_startLoop();
        console.log("[家居好物] 页面可见，粒子动画已恢复");
      }
    });

    shen_resize();
    shen_startLoop();
    console.log("[家居好物] canvas 粒子背景已启动");
  }

  /* ================= 分类与商品 ================= */

  function shen_setHint(shen_text) {
    var shen_hint = document.getElementById("shen_goods_hint");
    if (shen_hint) shen_hint.textContent = shen_text || "";
  }

  function shen_emptyHtml(shen_title, shen_desc) {
    return (
      '<div class="shen_empty">' +
      '<i class="ri-inbox-2-line"></i>' +
      '<p class="shen_empty__title">' + shen_toText(shen_title) + "</p>" +
      '<p class="shen_empty__desc">' + shen_toText(shen_desc) + "</p>" +
      "</div>"
    );
  }

  function shen_setActiveTab(shen_targetId) {
    var shen_tabs = document.querySelectorAll("#shen_category_tabs .shen_tab");
    for (var shen_i = 0; shen_i < shen_tabs.length; shen_i++) {
      var shen_id = Number(shen_tabs[shen_i].getAttribute("data-category")) || 0;
      var shen_active = shen_id === shen_targetId;
      if (shen_active) {
        shen_tabs[shen_i].classList.add("shen_tab--active");
      } else {
        shen_tabs[shen_i].classList.remove("shen_tab--active");
      }
      shen_tabs[shen_i].setAttribute("aria-selected", shen_active ? "true" : "false");
    }
  }

  // 渲染分类 tab（数据驱动）
  function shen_renderCategories(shen_list) {
    var shen_box = document.getElementById("shen_category_tabs");
    if (!shen_box) return;

    var shen_html =
      '<button class="shen_tab shen_tab--active" type="button" data-category="0" role="tab" aria-selected="true">全部</button>';

    for (var shen_i = 0; shen_i < shen_list.length; shen_i++) {
      var shen_item = shen_list[shen_i] || {};
      var shen_id = Number(shen_item.shen_id);
      var shen_name = shen_item.shen_name || "";
      if (!shen_id || !shen_name) continue;
      shen_html +=
        '<button class="shen_tab" type="button" data-category="' +
        shen_id +
        '" role="tab" aria-selected="false">' +
        shen_toText(shen_name) +
        "</button>";
    }

    shen_box.innerHTML = shen_html;
    shen_setActiveTab(shen_state.shen_categoryId);
  }

  function shen_loadCategories() {
    if (typeof window.shen_apiGet !== "function") {
      console.error("[家居好物] shen_apiGet 不可用，无法请求分类");
      shen_setHint("接口未就绪");
      return;
    }

    window.shen_apiGet("/api/category/list").then(function (shen_res) {
      if (!shen_res || shen_res.code !== 0 || !Array.isArray(shen_res.data)) {
        console.error("[家居好物] 分类加载失败：", shen_res);
        shen_setHint("分类加载失败");
        return;
      }
      console.log("[家居好物] 分类列表：", shen_res.data);
      shen_renderCategories(shen_res.data);
    });
  }

  // 单个商品卡片
  function shen_buildGoodsCard(shen_item) {
    var shen_source = shen_item || {};
    var shen_id = Number(shen_source.shen_id) || 0;
    var shen_titleRaw = shen_source.shen_title || "未命名好物";
    var shen_coverRaw = shen_source.shen_cover || "./images/banner/shen_banner_01.svg";
    var shen_descRaw = shen_source.shen_description || "暂无商品描述。";
    var shen_materialRaw = shen_source.shen_material || "未标注";
    var shen_categoryRaw = shen_source.shen_category_name || "家居好物";
    var shen_tags = shen_splitTags(shen_source.shen_tags, shen_categoryRaw);

    var shen_tagHtml = "";
    for (var shen_i = 0; shen_i < shen_tags.length; shen_i++) {
      var shen_tagClass = "shen_goods__tag";
      if (/热|爆|推荐|人气/.test(shen_tags[shen_i])) {
        shen_tagClass += " shen_goods__tag--hot";
      }
      shen_tagHtml +=
        '<span class="' + shen_tagClass + '">' + shen_toText(shen_tags[shen_i]) + "</span>";
    }

    var shen_detailUrl = "./detail.html?id=" + encodeURIComponent(shen_id);

    return (
      '<a class="shen_goods" href="' + shen_detailUrl + '">' +
      '<span class="shen_goods__cover">' +
      '<img src="' + shen_toText(shen_coverRaw) + '" alt="' + shen_toText(shen_titleRaw) +
      '" loading="lazy" onerror="this.onerror=null;this.src=\'./images/banner/shen_banner_01.svg\';">' +
      '<span class="shen_goods__badge">' + shen_toText(shen_categoryRaw) + "</span>" +
      "</span>" +
      '<span class="shen_goods__body">' +
      '<span class="shen_goods__tags">' + shen_tagHtml + "</span>" +
      '<span class="shen_goods__title">' + shen_toText(shen_titleRaw) + "</span>" +
      '<span class="shen_goods__desc">' + shen_toText(shen_descRaw) + "</span>" +
      '<span class="shen_goods__meta">' +
      '<span class="shen_goods__price">' + shen_priceText(shen_source.shen_price) + "</span>" +
      '<span class="shen_goods__material"><i class="ri-stack-line"></i>' + shen_toText(shen_materialRaw) + "</span>" +
      "</span>" +
      '<span class="shen_goods__more">查看详情 <i class="ri-arrow-right-line"></i></span>' +
      "</span>" +
      "</a>"
    );
  }

  // 按分类加载商品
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
      // 快速切换分类时，忽略已过期的旧响应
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

      var shen_html = '<div class="shen_goods-grid">';
      for (var shen_i = 0; shen_i < shen_list.length; shen_i++) {
        shen_html += shen_buildGoodsCard(shen_list[shen_i]);
      }
      shen_html += "</div>";

      shen_wrap.innerHTML = shen_html;
    });
  }

  // 分类 tab 点击（事件委托，兼容动态渲染）
  function shen_initTabs() {
    var shen_box = document.getElementById("shen_category_tabs");
    if (!shen_box) return;

    shen_box.addEventListener("click", function (shen_event) {
      var shen_target = shen_event.target;
      while (shen_target && shen_target !== shen_box && !shen_target.classList.contains("shen_tab")) {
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
        "[家居好物] 切换分类：" + shen_state.shen_categoryName + "（id=" + shen_categoryId + "）"
      );
      shen_loadGoods(shen_categoryId);
    });
  }

  /* ================= 初始化 ================= */

  function shen_init() {
    console.log("[家居好物] 首页初始化：", shen_projectInfo);
    shen_initHeaderScroll();
    shen_initBanner();
    shen_initCanvas();
    shen_initTabs();
    shen_loadCategories();
    shen_loadGoods(0);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", shen_init);
  } else {
    shen_init();
  }
})(window, document);
