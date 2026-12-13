/*
姓名：沈畅 | 学号：24001010931 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
家居好物 - 个人中心脚本（shen_profile.js）
功能：登录态判断、用户信息展示、我的收藏 / 浏览历史渲染与删除、管理端入口鉴权提示
*/
(function (window, document) {
  "use strict";

  var shen_favKey = "shen_favorites";
  var shen_historyKey = "shen_history";
  var shen_bannerFallback = "./images/banner/shen_banner_01.svg";

  var shen_el = {
    guest: document.getElementById("shen_profile_guest"),
    main: document.getElementById("shen_profile_main"),
    name: document.getElementById("shen_profile_name"),
    email: document.getElementById("shen_profile_email"),
    role: document.getElementById("shen_profile_role"),
    uid: document.getElementById("shen_profile_uid"),
    joined: document.getElementById("shen_profile_joined"),
    adminHint: document.getElementById("shen_profile_admin_hint"),
    logout: document.getElementById("shen_profile_logout"),
    panel: document.getElementById("shen_profile_panel"),
    clear: document.getElementById("shen_profile_clear"),
    favCount: document.getElementById("shen_profile_fav_count"),
    historyCount: document.getElementById("shen_profile_history_count")
  };

  var shen_state = {
    tab: "fav",
    isAdmin: false
  };

  /* ================= 通用工具 ================= */

  function shen_readList(shen_key) {
    var shen_raw = window.localStorage.getItem(shen_key);
    if (!shen_raw) return [];
    try {
      var shen_value = JSON.parse(shen_raw);
      return Array.isArray(shen_value) ? shen_value : [];
    } catch (shen_err) {
      console.error("[家居好物][我的] 本地数据解析失败：" + shen_key, shen_err);
      return [];
    }
  }

  function shen_writeList(shen_key, shen_list) {
    window.localStorage.setItem(shen_key, JSON.stringify(shen_list || []));
  }

  // 封面路径兜底：空值或仅文件名时补全为 ./images/photo/
  function shen_normalizeCover(shen_cover) {
    var shen_value = String(shen_cover || "").trim();
    if (!shen_value) return shen_bannerFallback;
    if (/^(https?:)?\/\//i.test(shen_value)) return shen_value;
    if (shen_value.charAt(0) === "/" || shen_value.indexOf("./") === 0) return shen_value;
    return "./images/photo/" + shen_value;
  }

  function shen_bindImageFallback(shen_scope) {
    var shen_imgs = (shen_scope || document).querySelectorAll("img[data-shen-fallback]");
    for (var shen_i = 0; shen_i < shen_imgs.length; shen_i++) {
      shen_imgs[shen_i].addEventListener("error", function () {
        if (this.getAttribute("data-shen-fallback-done") === "1") return;
        this.setAttribute("data-shen-fallback-done", "1");
        console.error("[家居好物][我的] 图片加载失败，使用 banner 兜底：", this.getAttribute("src"));
        this.src = shen_bannerFallback;
      });
    }
  }

  function shen_currentKey() {
    return shen_state.tab === "fav" ? shen_favKey : shen_historyKey;
  }

  function shen_currentLabel() {
    return shen_state.tab === "fav" ? "收藏" : "浏览历史";
  }

  /* ================= 渲染：收藏 / 历史 ================= */

  function shen_updateCounts() {
    var shen_favLen = shen_readList(shen_favKey).length;
    var shen_historyLen = shen_readList(shen_historyKey).length;
    if (shen_el.favCount) shen_el.favCount.textContent = String(shen_favLen);
    if (shen_el.historyCount) shen_el.historyCount.textContent = String(shen_historyLen);
    if (shen_el.clear) shen_el.clear.disabled = shen_readList(shen_currentKey()).length === 0;
    console.log("[家居好物][我的] 数据统计：收藏 " + shen_favLen + " 条，浏览历史 " + shen_historyLen + " 条");
  }

  function shen_itemMeta(shen_item) {
    if (shen_state.tab === "fav") {
      var shen_meta = [shen_item.shen_category_name, shen_item.shen_material]
        .filter(Boolean)
        .join(" · ");
      return shen_meta || "家居好物";
    }
    return "浏览于 " + (shen_item.shen_time || "—");
  }

  function shen_itemHtml(shen_item) {
    var shen_id = Number(shen_item.shen_id) || 0;
    var shen_title = window.shen_escapeHtml(shen_item.shen_title || "家居好物");
    var shen_cover = window.shen_escapeHtml(shen_normalizeCover(shen_item.shen_cover));
    var shen_price = window.shen_formatPrice(shen_item.shen_price);
    var shen_meta = window.shen_escapeHtml(shen_itemMeta(shen_item));

    return (
      '<article class="shen_profile__item" data-shen-item="' +
      shen_id +
      '" title="查看商品详情">' +
      '<span class="shen_profile__item-cover">' +
      '<img src="' +
      shen_cover +
      '" alt="' +
      shen_title +
      '" loading="lazy" data-shen-fallback="1">' +
      "</span>" +
      '<div class="shen_profile__item-body">' +
      '<h3 class="shen_profile__item-title">' +
      shen_title +
      "</h3>" +
      '<p class="shen_profile__item-meta">' +
      shen_meta +
      "</p>" +
      '<div class="shen_profile__item-foot">' +
      '<span class="shen_profile__item-price">' +
      shen_price +
      "</span>" +
      '<button class="shen_profile__item-del" type="button" data-shen-del="' +
      shen_id +
      '" aria-label="删除 ' +
      shen_title +
      '" title="删除">' +
      '<i class="ri-delete-bin-6-line" aria-hidden="true"></i>' +
      "</button>" +
      "</div>" +
      "</div>" +
      "</article>"
    );
  }

  function shen_emptyHtml() {
    var shen_isFav = shen_state.tab === "fav";
    return (
      '<div class="shen_empty">' +
      '<i class="' +
      (shen_isFav ? "iconfont icon-shoucang" : "iconfont icon-dingdan") +
      '" aria-hidden="true"></i>' +
      '<p class="shen_empty__title">' +
      (shen_isFav ? "收藏夹还是空的" : "暂无浏览记录") +
      "</p>" +
      '<p class="shen_empty__desc">' +
      (shen_isFav
        ? "在商品详情页点击「收藏」，喜欢的好物会出现在这里。"
        : "浏览过的商品会自动记录在这里，最多保留 20 条。") +
      "</p>" +
      '<a class="shen_btn shen_btn--primary shen_btn--sm" href="./list.html">' +
      '<i class="iconfont icon-shangcheng " aria-hidden="true"></i>去列表逛逛</a>' +
      "</div>"
    );
  }

  function shen_renderPanel() {
    if (!shen_el.panel) return;

    var shen_list = shen_readList(shen_currentKey());
    if (!shen_list.length) {
      shen_el.panel.innerHTML = shen_emptyHtml();
      console.log("[家居好物][我的] " + shen_currentLabel() + "为空，展示空状态");
    } else {
      shen_el.panel.innerHTML =
        '<div class="shen_profile__grid">' + shen_list.map(shen_itemHtml).join("") + "</div>";
      shen_bindImageFallback(shen_el.panel);
      console.log("[家居好物][我的] " + shen_currentLabel() + "已渲染（" + shen_list.length + " 条）", shen_list);
    }

    shen_updateCounts();
  }

  function shen_removeItem(shen_id) {
    var shen_key = shen_currentKey();
    var shen_before = shen_readList(shen_key);
    var shen_after = shen_before.filter(function (shen_item) {
      return Number(shen_item.shen_id) !== Number(shen_id);
    });

    if (shen_after.length === shen_before.length) {
      console.error("[家居好物][我的] 未找到待删除记录：" + shen_id);
      return;
    }

    shen_writeList(shen_key, shen_after);
    console.log("[家居好物][我的] 已删除" + shen_currentLabel() + "：" + shen_id, shen_after);
    shen_renderPanel();
    window.shen_showToast("已删除该条记录");
  }

  function shen_clearCurrent() {
    var shen_key = shen_currentKey();
    var shen_list = shen_readList(shen_key);
    if (!shen_list.length) {
      window.shen_showToast("当前没有可清空的内容", "error");
      return;
    }

    var shen_label = shen_currentLabel();
    if (!window.confirm("确定清空全部" + shen_label + "吗？此操作不可恢复。")) {
      console.log("[家居好物][我的] 已取消清空" + shen_label);
      return;
    }

    shen_writeList(shen_key, []);
    console.log("[家居好物][我的] 已清空" + shen_label);
    shen_renderPanel();
    window.shen_showToast("已清空" + shen_label);
  }

  /* ================= 用户信息 ================= */

  function shen_renderUser(shen_user) {
    shen_user = shen_user || {};
    var shen_name = shen_user.shen_username || shen_user.username || "家居好物用户";
    var shen_email = shen_user.shen_email || "未填写邮箱";
    var shen_role = shen_user.shen_role || shen_user.role || "user";
    var shen_isAdmin = shen_role === "admin";
    shen_state.isAdmin = shen_isAdmin;

    if (shen_el.name) shen_el.name.textContent = shen_name;
    if (shen_el.email) shen_el.email.textContent = shen_email;
    if (shen_el.uid) shen_el.uid.textContent = shen_user.shen_id ? "No." + shen_user.shen_id : "—";
    if (shen_el.joined) {
      shen_el.joined.textContent = shen_user.shen_create_at || shen_user.create_at || "—";
    }

    if (shen_el.role) {
      shen_el.role.className = "shen_profile__role" + (shen_isAdmin ? " shen_profile__role--admin" : "");
      shen_el.role.innerHTML =
        '<i class="' +
        (shen_isAdmin ? "ri-shield-star-line" : "iconfont icon-gerenzhongxin") +
        '" aria-hidden="true"></i>' +
        (shen_isAdmin ? "管理员" : "普通用户");
    }

    if (shen_el.adminHint) {
      shen_el.adminHint.textContent = shen_isAdmin
        ? "当前账号具备管理员权限，可进入管理端维护商品、分类与用户。"
        : "当前为普通用户，管理入口仅管理员可访问，点击将提示权限不足。";
    }

    console.log("[家居好物][我的] 用户信息已渲染：", shen_user);
  }

  function shen_showGuest(shen_isExpired) {
    if (shen_el.guest) shen_el.guest.hidden = false;
    if (shen_el.main) shen_el.main.hidden = true;
    console.log("[家居好物][我的] 未登录，展示登录引导");
    if (shen_isExpired) {
      window.shen_showToast("登录状态已失效，请重新登录", "error");
    }
  }

  // 拉取最新用户信息（含注册时间），失败时继续使用本地缓存
  function shen_loadUserInfo() {
    window
      .shen_apiGet("/api/user/info", true)
      .then(function (shen_res) {
        if (!shen_res) return;

        if (shen_res.code === 0 && shen_res.data) {
          var shen_data = shen_res.data;
          var shen_merged = {
            shen_id: shen_data.shen_id,
            shen_username: shen_data.shen_username,
            shen_email: shen_data.shen_email || "",
            shen_role: shen_data.shen_role || "user",
            shen_create_at: shen_data.shen_create_at || "",
            username: shen_data.shen_username,
            role: shen_data.shen_role || "user"
          };
          window.shen_setUser(shen_merged);
          shen_renderUser(shen_merged);
          console.log("[家居好物][我的] 用户信息已同步", shen_merged);
        } else if (shen_res.code === 401) {
          console.error("[家居好物][我的] 登录态失效，转为登录引导", shen_res);
          window.shen_clearToken();
          window.shen_clearUser();
          shen_showGuest(true);
        } else {
          console.error("[家居好物][我的] 用户信息获取失败，继续使用本地缓存", shen_res);
        }
      });
  }

  /* ================= 事件绑定 ================= */

  function shen_bindEvents() {
    // tab 切换
    var shen_tabs = document.querySelectorAll("[data-shen-tab]");
    for (var shen_i = 0; shen_i < shen_tabs.length; shen_i++) {
      shen_tabs[shen_i].addEventListener("click", function () {
        var shen_tab = this.getAttribute("data-shen-tab");
        if (!shen_tab || shen_tab === shen_state.tab) return;
        shen_state.tab = shen_tab;

        for (var shen_j = 0; shen_j < shen_tabs.length; shen_j++) {
          var shen_active = shen_tabs[shen_j].getAttribute("data-shen-tab") === shen_tab;
          shen_tabs[shen_j].classList.toggle("is-active", shen_active);
          shen_tabs[shen_j].setAttribute("aria-selected", shen_active ? "true" : "false");
        }

        console.log("[家居好物][我的] 切换面板：" + shen_currentLabel());
        shen_renderPanel();
      });
    }

    // 收藏 / 历史卡片：删除与跳转
    if (shen_el.panel) {
      shen_el.panel.addEventListener("click", function (shen_event) {
        var shen_delBtn = shen_event.target.closest ? shen_event.target.closest("[data-shen-del]") : null;
        if (shen_delBtn) {
          shen_event.preventDefault();
          shen_event.stopPropagation();
          shen_removeItem(shen_delBtn.getAttribute("data-shen-del"));
          return;
        }

        var shen_card = shen_event.target.closest ? shen_event.target.closest("[data-shen-item]") : null;
        if (shen_card) {
          var shen_id = shen_card.getAttribute("data-shen-item");
          console.log("[家居好物][我的] 打开商品详情：" + shen_id);
          window.location.href = "./detail.html?id=" + encodeURIComponent(shen_id);
        }
      });
    }

    // 清空
    if (shen_el.clear) shen_el.clear.addEventListener("click", shen_clearCurrent);

    // 退出登录
    if (shen_el.logout) {
      shen_el.logout.addEventListener("click", function () {
        console.log("[家居好物][我的] 用户主动退出登录");
        window.shen_logout();
      });
    }

    // 管理端入口：非管理员提示但仍可跳转（由后台页鉴权兜底）
    var shen_adminLinks = document.querySelectorAll("[data-shen-admin-link]");
    for (var shen_k = 0; shen_k < shen_adminLinks.length; shen_k++) {
      shen_adminLinks[shen_k].addEventListener("click", function () {
        var shen_href = this.getAttribute("href") || "";
        if (!shen_state.isAdmin) {
          console.error("[家居好物][我的] 非管理员点击管理入口，仅提示不拦截：" + shen_href);
          window.shen_showToast("仅管理员可访问", "error");
        } else {
          console.log("[家居好物][我的] 管理员进入管理端：" + shen_href);
        }
      });
    }
  }

  /* ================= 初始化 ================= */

  function shen_init() {
    if (!shen_el.panel) return;

    shen_bindEvents();

    var shen_token = window.shen_getToken();
    var shen_user = window.shen_getUser();

    if (!shen_token || !shen_user) {
      shen_showGuest(false);
      return;
    }

    if (shen_el.guest) shen_el.guest.hidden = true;
    if (shen_el.main) shen_el.main.hidden = false;

    shen_renderUser(shen_user);
    shen_renderPanel();
    shen_loadUserInfo();

    console.log("[家居好物][我的] 个人中心已初始化");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", shen_init);
  } else {
    shen_init();
  }
})(window, document);
