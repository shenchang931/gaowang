/*
姓名：沈畅 | 学号：24001010931 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
家居好物 - 商品详情页脚本（shen_detail.js）
功能：详情渲染、本地收藏、浏览历史、相似商品推荐
*/
(function (window, document) {
  "use strict";

  var shen_favKey = "shen_favorites";
  var shen_historyKey = "shen_history";
  var shen_historyLimit = 20;
  var shen_bannerFallback = "./images/banner/shen_banner_01.svg";
  var shen_currentGoods = null;

  var shen_el = {
    loading: document.getElementById("shen_detail_loading"),
    main: document.getElementById("shen_detail_main"),
    empty: document.getElementById("shen_detail_empty"),
    emptyTitle: document.getElementById("shen_detail_empty_title"),
    emptyDesc: document.getElementById("shen_detail_empty_desc"),
    crumbName: document.getElementById("shen_crumb_name"),
    cover: document.getElementById("shen_detail_cover"),
    eyebrow: document.getElementById("shen_detail_eyebrow"),
    title: document.getElementById("shen_detail_title"),
    price: document.getElementById("shen_detail_price"),
    stock: document.getElementById("shen_detail_stock"),
    tags: document.getElementById("shen_detail_tags"),
    category: document.getElementById("shen_detail_category"),
    material: document.getElementById("shen_detail_material"),
    date: document.getElementById("shen_detail_date"),
    code: document.getElementById("shen_detail_code"),
    desc: document.getElementById("shen_detail_desc"),
    specs: document.getElementById("shen_detail_specs"),
    favBtn: document.getElementById("shen_detail_fav"),
    favGoBtn: document.getElementById("shen_detail_fav_go"),
    note: document.getElementById("shen_detail_note"),
    similarSection: document.getElementById("shen_detail_similar_section"),
    similar: document.getElementById("shen_detail_similar")
  };

  /* ================= 通用工具 ================= */

  // 安全读取 localStorage 中的数组
  function shen_readList(shen_key) {
    var shen_raw = window.localStorage.getItem(shen_key);
    if (!shen_raw) return [];
    try {
      var shen_value = JSON.parse(shen_raw);
      return Array.isArray(shen_value) ? shen_value : [];
    } catch (shen_err) {
      console.error("[家居好物][详情] 本地数据解析失败：" + shen_key, shen_err);
      return [];
    }
  }

  function shen_writeList(shen_key, shen_list) {
    window.localStorage.setItem(shen_key, JSON.stringify(shen_list));
  }

  // 封面路径兜底：空值或仅文件名时补全为 ./images/photo/
  function shen_normalizeCover(shen_cover) {
    var shen_value = String(shen_cover || "").trim();
    if (!shen_value) return shen_bannerFallback;
    if (/^(https?:)?\/\//i.test(shen_value)) return shen_value;
    if (shen_value.charAt(0) === "/" || shen_value.indexOf("./") === 0) return shen_value;
    return "./images/photo/" + shen_value;
  }

  // 标签字符串 → 数组
  function shen_splitTags(shen_tags) {
    return String(shen_tags || "")
      .split(/[,，、;；|/\s]+/)
      .map(function (shen_item) {
        return shen_item.trim();
      })
      .filter(Boolean);
  }

  function shen_pad(shen_num) {
    return String(shen_num).padStart(2, "0");
  }

  // 当前时间：yyyy-MM-dd HH:mm:ss
  function shen_nowText() {
    var shen_date = new Date();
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

  function shen_bindImageFallback(shen_scope) {
    var shen_imgs = (shen_scope || document).querySelectorAll("img[data-shen-fallback]");
    for (var shen_i = 0; shen_i < shen_imgs.length; shen_i++) {
      shen_imgs[shen_i].addEventListener("error", function () {
        if (this.getAttribute("data-shen-fallback-done") === "1") return;
        this.setAttribute("data-shen-fallback-done", "1");
        console.error("[家居好物][详情] 图片加载失败，使用 banner 兜底：", this.getAttribute("src"));
        this.src = shen_bannerFallback;
      });
    }
  }

  /* ================= 收藏 ================= */

  // 商品快照（写入 shen_favorites）
  function shen_snapshot(shen_goods) {
    return {
      shen_id: Number(shen_goods.shen_id),
      shen_title: shen_goods.shen_title || "",
      shen_cover: shen_normalizeCover(shen_goods.shen_cover),
      shen_price: Number(shen_goods.shen_price) || 0,
      shen_category_name: shen_goods.shen_category_name || "",
      shen_material: shen_goods.shen_material || "",
      shen_added_at: shen_nowText()
    };
  }

  function shen_findFavIndex(shen_list, shen_id) {
    for (var shen_i = 0; shen_i < shen_list.length; shen_i++) {
      if (Number(shen_list[shen_i].shen_id) === Number(shen_id)) return shen_i;
    }
    return -1;
  }

  // 添加收藏：返回 true 表示本次新增，false 表示已存在
  function shen_addFavorite() {
    if (!shen_currentGoods) return false;
    var shen_list = shen_readList(shen_favKey);
    if (shen_findFavIndex(shen_list, shen_currentGoods.shen_id) !== -1) return false;

    shen_list.unshift(shen_snapshot(shen_currentGoods));
    shen_writeList(shen_favKey, shen_list);
    console.log("[家居好物][详情] 已加入收藏：" + shen_currentGoods.shen_title, shen_list);
    return true;
  }

  function shen_removeFavorite() {
    if (!shen_currentGoods) return false;
    var shen_list = shen_readList(shen_favKey);
    var shen_index = shen_findFavIndex(shen_list, shen_currentGoods.shen_id);
    if (shen_index === -1) return false;

    shen_list.splice(shen_index, 1);
    shen_writeList(shen_favKey, shen_list);
    console.log("[家居好物][详情] 已取消收藏：" + shen_currentGoods.shen_title, shen_list);
    return true;
  }

  function shen_isFavorite() {
    if (!shen_currentGoods) return false;
    return shen_findFavIndex(shen_readList(shen_favKey), shen_currentGoods.shen_id) !== -1;
  }

  function shen_updateFavButton() {
    var shen_fav = shen_isFavorite();
    shen_el.favBtn.innerHTML = shen_fav
      ? '<i class="iconfont icon-shoucang "></i><span>已收藏</span>'
      : '<i class="iconfont icon-shoucang "></i><span>收藏</span>';
    shen_el.favBtn.classList.toggle("is-active", shen_fav);
    shen_el.favBtn.setAttribute("aria-pressed", shen_fav ? "true" : "false");
  }

  // 未登录提示文案
  function shen_isLogin() {
    return !!(window.shen_getToken() && window.shen_getUser());
  }

  function shen_favTip(shen_added) {
    if (!shen_added) return "该商品已在收藏夹中";
    return shen_isLogin() ? "已加入收藏夹" : "已加入本地收藏，登录后可同步";
  }

  function shen_handleFavToggle() {
    if (!shen_currentGoods) return;
    if (shen_isFavorite()) {
      shen_removeFavorite();
      window.shen_showToast("已取消收藏");
    } else {
      var shen_added = shen_addFavorite();
      window.shen_showToast(shen_favTip(shen_added));
    }
    shen_updateFavButton();
  }

  function shen_handleFavGo() {
    if (!shen_currentGoods) return;
    var shen_added = shen_addFavorite();
    shen_updateFavButton();
    window.shen_showToast(shen_favTip(shen_added) + "，正在前往我的");
    window.setTimeout(function () {
      window.location.href = "./profile.html";
    }, 600);
  }

  /* ================= 浏览历史 ================= */

  function shen_recordHistory(shen_goods) {
    var shen_list = shen_readList(shen_historyKey).filter(function (shen_item) {
      return Number(shen_item.shen_id) !== Number(shen_goods.shen_id);
    });

    shen_list.unshift({
      shen_id: Number(shen_goods.shen_id),
      shen_title: shen_goods.shen_title || "",
      shen_cover: shen_normalizeCover(shen_goods.shen_cover),
      shen_price: Number(shen_goods.shen_price) || 0,
      shen_time: shen_nowText()
    });

    if (shen_list.length > shen_historyLimit) {
      shen_list = shen_list.slice(0, shen_historyLimit);
    }

    shen_writeList(shen_historyKey, shen_list);
    console.log("[家居好物][详情] 浏览历史已更新（" + shen_list.length + " 条）", shen_list);
  }

  /* ================= 渲染 ================= */

  function shen_renderDetail(shen_goods) {
    shen_currentGoods = shen_goods;

    var shen_title = String(shen_goods.shen_title || "商品详情");
    var shen_categoryName = String(shen_goods.shen_category_name || "未分类");
    var shen_material = String(shen_goods.shen_material || "—");

    document.title = shen_title + " | 家居好物";
    shen_el.crumbName.textContent = shen_title;
    shen_el.crumbName.title = shen_title;
    shen_el.eyebrow.textContent = shen_categoryName + " · HOME GOODS";
    shen_el.title.textContent = shen_title;

    shen_el.cover.src = shen_normalizeCover(shen_goods.shen_cover);
    shen_el.cover.alt = shen_title + " 封面";
    shen_el.cover.setAttribute("data-shen-fallback", "1");
    shen_bindImageFallback(shen_el.main);

    shen_el.price.textContent = window.shen_formatPrice(shen_goods.shen_price);
    shen_el.stock.innerHTML =
      '<i class="iconfont icon-liebiao "></i>库存 ' + window.shen_escapeHtml(shen_goods.shen_stock) + " 件";

    // 标签 chip
    var shen_tags = shen_splitTags(shen_goods.shen_tags);
    if (!shen_tags.length) {
      shen_el.tags.innerHTML = '<li class="shen_detail__tag">家居好物</li>';
    } else {
      shen_el.tags.innerHTML = shen_tags
        .map(function (shen_tag) {
          return '<li class="shen_detail__tag">' + window.shen_escapeHtml(shen_tag) + "</li>";
        })
        .join("");
    }

    // 参数
    shen_el.category.textContent = shen_categoryName;
    shen_el.material.textContent = shen_material;
    shen_el.date.textContent = shen_goods.shen_create_at || "—";
    shen_el.code.textContent = "No." + shen_goods.shen_id;

    // 完整描述（按换行拆段）
    var shen_text = String(shen_goods.shen_description || "").trim() || "暂无更多描述。";
    shen_el.desc.innerHTML = shen_text
      .split(/\n+/)
      .filter(Boolean)
      .map(function (shen_para) {
        return '<p class="shen_detail__desc-p">' + window.shen_escapeHtml(shen_para.trim()) + "</p>";
      })
      .join("");

    // 规格清单
    var shen_specItems = [
      ["商品分类", shen_categoryName],
      ["主要材质", shen_material],
      ["库存数量", shen_goods.shen_stock + " 件"],
      ["上架时间", shen_goods.shen_create_at || "—"],
      ["商品编号", "No." + shen_goods.shen_id]
    ];
    shen_el.specs.innerHTML = shen_specItems
      .map(function (shen_item) {
        return (
          '<li class="shen_detail__spec"><span class="shen_detail__spec-label">' +
          window.shen_escapeHtml(shen_item[0]) +
          '</span><span class="shen_detail__spec-value">' +
          window.shen_escapeHtml(shen_item[1]) +
          "</span></li>"
        );
      })
      .join("");

    // 登录与收藏状态提示
    shen_el.note.textContent = shen_isLogin()
      ? "已登录，收藏会保存在本地并支持同步；本次浏览已记录到浏览历史（最多 20 条）。"
      : "未登录也可收藏到本地，登录后可同步；本次浏览已记录到浏览历史（最多 20 条）。";

    shen_updateFavButton();
  }

  function shen_renderSimilar(shen_list) {
    if (!shen_list.length) {
      shen_el.similarSection.hidden = true;
      return;
    }

    shen_el.similar.innerHTML = shen_list
      .map(function (shen_goods) {
        var shen_score = (Number(shen_goods.shen_score) || 0) * 100;
        var shen_meta = [shen_goods.shen_material, shen_goods.shen_category_name]
          .filter(Boolean)
          .join(" · ");

        return (
          '<a class="shen_goods shen_detail__similar-card" href="./detail.html?id=' +
          encodeURIComponent(shen_goods.shen_id) +
          '">' +
          '<div class="shen_goods__cover">' +
          '<span class="shen_detail__score"><i class="ri-sparkling-line"></i>相似度 ' +
          shen_score.toFixed(2) +
          "%</span>" +
          '<img src="' +
          window.shen_escapeHtml(shen_normalizeCover(shen_goods.shen_cover)) +
          '" alt="' +
          window.shen_escapeHtml(shen_goods.shen_title) +
          '" loading="lazy" data-shen-fallback="1">' +
          "</div>" +
          '<div class="shen_goods__body">' +
          '<div class="shen_goods__title">' +
          window.shen_escapeHtml(shen_goods.shen_title) +
          "</div>" +
          '<div class="shen_goods__desc">' +
          window.shen_escapeHtml(shen_meta || "值得久处的家居好物") +
          "</div>" +
          '<div class="shen_goods__meta">' +
          '<span class="shen_goods__price-wrap">' +
          '<span class="shen_goods__price">' +
          window.shen_formatPrice(shen_goods.shen_price) +
          "</span>" +
          '<span class="shen_goods__member">会员价</span>' +
          "</span>" +
          '<span class="shen_goods__tag">' +
          window.shen_escapeHtml(shen_goods.shen_category_name || "好物") +
          "</span>" +
          "</div>" +
          "</div>" +
          "</a>"
        );
      })
      .join("");

    shen_el.similarSection.hidden = false;
    shen_bindImageFallback(shen_el.similar);
    console.log("[家居好物][详情] 相关好物已渲染（" + shen_list.length + " 条）");
  }

  /* ================= 加载 ================= */

  function shen_showEmpty(shen_title, shen_desc) {
    shen_el.loading.hidden = true;
    shen_el.main.hidden = true;
    shen_el.similarSection.hidden = true;
    shen_el.emptyTitle.textContent = shen_title;
    shen_el.emptyDesc.textContent = shen_desc;
    shen_el.empty.hidden = false;
  }

  function shen_loadDetail(shen_id) {
    window
      .shen_apiGet("/api/goods/detail?id=" + encodeURIComponent(shen_id))
      .then(function (shen_res) {
        if (!shen_res || shen_res.code !== 0 || !shen_res.data) {
          console.error("[家居好物][详情] 商品详情获取失败：", shen_res);
          if (shen_res && shen_res.code === 404) {
            shen_showEmpty("商品不存在", "该商品可能已下架，去看看其他好物吧。");
          } else {
            shen_showEmpty(
              "商品加载失败",
              (shen_res && shen_res.msg) || "服务器开小差了，请稍后再试。"
            );
            window.shen_showToast((shen_res && shen_res.msg) || "商品加载失败", "error");
          }
          return;
        }

        console.log("[家居好物][详情] 商品详情：", shen_res.data);
        shen_renderDetail(shen_res.data);
        shen_recordHistory(shen_res.data);

        shen_el.loading.hidden = true;
        shen_el.empty.hidden = true;
        shen_el.main.hidden = false;

        shen_loadSimilar(shen_res.data.shen_id);
      });
  }

  function shen_loadSimilar(shen_id) {
    window
      .shen_apiGet("/api/goods/similar?id=" + encodeURIComponent(shen_id))
      .then(function (shen_res) {
        if (!shen_res || shen_res.code !== 0 || !Array.isArray(shen_res.data)) {
          console.error("[家居好物][详情] 相关好物获取失败，已隐藏该板块：", shen_res);
          shen_el.similarSection.hidden = true;
          return;
        }
        console.log("[家居好物][详情] 相关好物：", shen_res.data);
        shen_renderSimilar(shen_res.data.slice(0, 5));
      });
  }

  /* ================= 初始化 ================= */

  function shen_init() {
    // 导航高亮：详情页归属「全部商品」
    var shen_links = document.querySelectorAll(".shen_nav__link");
    for (var shen_i = 0; shen_i < shen_links.length; shen_i++) {
      var shen_href = (shen_links[shen_i].getAttribute("href") || "").split("?")[0];
      if (shen_href.split("/").pop() === "list.html") {
        shen_links[shen_i].classList.add("shen_nav__link--active");
      }
    }

    shen_el.favBtn.addEventListener("click", shen_handleFavToggle);
    shen_el.favGoBtn.addEventListener("click", shen_handleFavGo);

    var shen_idRaw = window.shen_getQuery("id");
    var shen_id = parseInt(shen_idRaw, 10);

    if (!Number.isFinite(shen_id) || shen_id < 1) {
      console.error("[家居好物][详情] URL 缺少有效的 id 参数：", shen_idRaw);
      shen_showEmpty("缺少商品编号", "未获取到有效的商品 id，正在返回全部商品…");
      window.shen_showToast("未找到商品编号，即将返回商品列表", "error");
      window.setTimeout(function () {
        window.location.href = "./list.html";
      }, 1600);
      return;
    }

    shen_loadDetail(shen_id);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", shen_init);
  } else {
    shen_init();
  }
})(window, document);
