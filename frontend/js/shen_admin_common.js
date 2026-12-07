/*
姓名：沈畅 | 学号：24001010931 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
家居好物 - 管理端公共脚本（shen_admin_common.js）
职责：后台布局渲染、管理员鉴权守卫、管理接口请求（GET/POST/PUT/DELETE）、分页组件、弹窗与错误提示。
依赖：shen_common.js（shen_requireAdmin / shen_getToken / shen_getUser / shen_clearToken / shen_clearUser /
      shen_apiGet / shen_apiPost / shen_showToast / shen_escapeHtml）
*/
(function (window, document) {
  "use strict";

  var shen_loginPage = "./admin-login.html";

  var shen_adminMenu = [
    { shen_key: "dashboard", shen_href: "./admin-dashboard.html", shen_icon: "ri-dashboard-line", shen_text: "仪表盘" },
    { shen_key: "goods", shen_href: "./admin-goods.html", shen_icon: "ri-shopping-bag-3-line", shen_text: "商品管理" },
    { shen_key: "category", shen_href: "./admin-category.html", shen_icon: "ri-price-tag-3-line", shen_text: "分类管理" },
    { shen_key: "user", shen_href: "./admin-user.html", shen_icon: "ri-user-settings-line", shen_text: "用户管理" }
  ];

  /* ================= 鉴权 ================= */

  // 清理登录态并跳转后台登录页
  function shen_adminRedirectLogin(shen_reason) {
    console.error("[家居好物][管理端] 跳转登录页：" + (shen_reason || "登录状态无效"));
    if (window.shen_clearToken) window.shen_clearToken();
    if (window.shen_clearUser) window.shen_clearUser();
    window.location.replace(shen_loginPage);
  }

  /**
   * 页面级管理员守卫：先调用公共 shen_requireAdmin()，再校验 shen_role
   * @returns {object|null} 通过返回管理员对象，不通过返回 null（并已跳转登录页）
   */
  function shen_adminGuard() {
    var shen_token = window.shen_getToken ? window.shen_getToken() : "";
    var shen_user = window.shen_getUser ? window.shen_getUser() : null;

    // 公共脚本 shen_requireAdmin 读取 role 字段，此处补齐兼容别名
    if (shen_token && shen_user && shen_user.shen_role === "admin" && shen_user.role !== "admin") {
      shen_user.role = "admin";
      shen_user.username = shen_user.username || shen_user.shen_username;
      if (window.shen_setUser) window.shen_setUser(shen_user);
    }

    if (typeof window.shen_requireAdmin === "function" && !window.shen_requireAdmin()) {
      return null;
    }

    if (!shen_token || !shen_user || shen_user.shen_role !== "admin") {
      shen_adminRedirectLogin("缺少 token 或 shen_role 非 admin");
      return null;
    }

    console.log("[家居好物][管理端] 管理员鉴权通过", shen_user);
    return shen_user;
  }

  // 退出登录：回到后台登录页
  function shen_adminLogout() {
    console.log("[家居好物][管理端] 退出登录");
    if (window.shen_clearToken) window.shen_clearToken();
    if (window.shen_clearUser) window.shen_clearUser();
    window.location.replace(shen_loginPage);
  }

  /* ================= 布局 ================= */

  /**
   * 渲染侧边栏与顶栏
   * @param {{active:string,title:string,user:object}} shen_options
   */
  function shen_adminInitLayout(shen_options) {
    var shen_opts = shen_options || {};
    var shen_user = shen_opts.user || window.shen_getUser() || {};
    var shen_sidebar = document.getElementById("shen_admin_sidebar");
    var shen_topbar = document.getElementById("shen_admin_topbar");
    var shen_username = shen_user.shen_username || shen_user.username || "管理员";

    if (shen_sidebar) {
      var shen_navHtml = "";
      for (var shen_i = 0; shen_i < shen_adminMenu.length; shen_i++) {
        var shen_item = shen_adminMenu[shen_i];
        var shen_active = shen_item.shen_key === shen_opts.active ? " is-active" : "";
        shen_navHtml +=
          '<a class="shen_admin__nav-item' +
          shen_active +
          '" href="' +
          shen_item.shen_href +
          '"><i class="' +
          shen_item.shen_icon +
          '"></i>' +
          shen_item.shen_text +
          "</a>";
      }

      shen_sidebar.innerHTML =
        '<div class="shen_admin__brand">' +
        '<span class="shen_admin__brand-mark"><svg class="shen_brand__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.6 12 3l9 7.6"/><path d="M5.5 9.4V20h13V9.4"/><path d="M9.6 20v-5.4h4.8V20"/></svg></span>' +
        '<span><span class="shen_admin__brand-name">家居好物</span>' +
        '<span class="shen_admin__brand-sub">管理端</span></span>' +
        "</div>" +
        '<nav class="shen_admin__nav">' +
        shen_navHtml +
        '<span class="shen_admin__nav-divider"></span>' +
        '<a class="shen_admin__nav-item" href="./index.html"><i class="ri-arrow-go-back-line"></i>返回前台</a>' +
        '<button class="shen_admin__nav-item shen_admin__nav-item--logout" type="button" data-shen-admin-logout>' +
        '<i class="ri-logout-box-r-line"></i>退出登录</button>' +
        "</nav>" +
        '<div class="shen_admin__sidebar-foot">沈畅 · 24001010931<br>高级网页设计 I · 三级项目</div>';
    }

    if (shen_topbar) {
      shen_topbar.innerHTML =
        '<div class="shen_admin__topbar-title">' +
        "<h1>" +
        (window.shen_escapeHtml ? window.shen_escapeHtml(shen_opts.title || "管理端") : shen_opts.title || "管理端") +
        "</h1><span>家居好物 · 管理端</span></div>" +
        '<div class="shen_admin__topbar-user">' +
        '<span class="shen_admin__avatar"><i class="ri-user-line"></i></span>' +
        '<span class="shen_admin__user-name">' +
        (window.shen_escapeHtml ? window.shen_escapeHtml(shen_username) : shen_username) +
        "</span>" +
        '<span class="shen_admin__role">管理员</span>' +
        '<button class="shen_admin__topbar-logout" type="button" data-shen-admin-logout>' +
        '<i class="ri-logout-box-r-line"></i>退出</button>' +
        "</div>";
    }

    var shen_logoutBtns = document.querySelectorAll("[data-shen-admin-logout]");
    for (var shen_j = 0; shen_j < shen_logoutBtns.length; shen_j++) {
      shen_logoutBtns[shen_j].addEventListener("click", shen_adminLogout);
    }

    console.log("[家居好物][管理端] 布局渲染完成：" + (shen_opts.title || ""));
  }

  /* ================= 管理接口请求 ================= */

  // 统一处理 401：返回 null 表示已跳转登录页
  function shen_adminCheckAuth(shen_json) {
    if (shen_json && Number(shen_json.code) === 401) {
      shen_adminRedirectLogin("接口返回 401");
      return null;
    }
    return shen_json;
  }

  function shen_adminGet(shen_url) {
    return window.shen_apiGet(shen_url, true, shen_loginPage).then(shen_adminCheckAuth);
  }

  function shen_adminPost(shen_url, shen_body) {
    return window.shen_apiPost(shen_url, shen_body, true, shen_loginPage).then(shen_adminCheckAuth);
  }

  // PUT / DELETE：公共脚本未提供，按同一约定封装
  function shen_adminRequestByMethod(shen_method, shen_url, shen_body) {
    var shen_headers = { "Content-Type": "application/json" };
    var shen_token = window.shen_getToken ? window.shen_getToken() : "";
    if (shen_token) shen_headers.Authorization = "Bearer " + shen_token;

    var shen_fetchOptions = { method: shen_method, headers: shen_headers, cache: "no-store" };
    if (shen_body !== undefined && shen_body !== null) {
      shen_fetchOptions.body = JSON.stringify(shen_body);
    }

    console.log("[家居好物][管理端] 请求：" + shen_method + " " + shen_url, shen_body || null);

    return window
      .fetch(shen_url, shen_fetchOptions)
      .then(function (shen_res) {
        if (shen_res.status === 401) {
          shen_adminRedirectLogin("HTTP 401");
          return null;
        }
        return shen_res.json();
      })
      .then(function (shen_json) {
        if (!shen_json) return null;
        if (shen_json.code === 0) {
          console.log("[家居好物][管理端] 响应：" + shen_url, shen_json);
        } else {
          console.error("[家居好物][管理端] 业务失败：" + shen_url, shen_json);
        }
        return shen_adminCheckAuth(shen_json);
      })
      .catch(function (shen_err) {
        console.error("[家居好物][管理端] 请求异常：" + shen_url, shen_err);
        return { code: -1, msg: "网络异常，请稍后再试", data: null };
      });
  }

  function shen_adminPut(shen_url, shen_body) {
    return shen_adminRequestByMethod("PUT", shen_url, shen_body);
  }

  function shen_adminDelete(shen_url) {
    return shen_adminRequestByMethod("DELETE", shen_url, null);
  }

  // 业务失败统一提示（401 已在请求层处理）
  function shen_adminToastError(shen_msg) {
    window.shen_showToast(shen_msg || "操作失败，请稍后再试", "error");
  }

  /* ================= 列表数据兼容读取 ================= */

  // 兼容 { shen_total, shen_page, shen_size, shen_list } 与 { total, page, size, list }
  function shen_adminReadList(shen_data, shen_defaultSize) {
    var shen_source = shen_data || {};
    var shen_list = shen_source.shen_list || shen_source.list || [];
    var shen_total = Number(
      shen_source.shen_total !== undefined ? shen_source.shen_total : shen_source.total
    );
    return {
      shen_total: isFinite(shen_total) ? shen_total : shen_list.length,
      shen_page: Number(shen_source.shen_page || shen_source.page) || 1,
      shen_size: Number(shen_source.shen_size || shen_source.size) || shen_defaultSize || 8,
      shen_list: shen_list
    };
  }

  /* ================= 分页组件 ================= */

  /**
   * 渲染分页
   * @param {HTMLElement} shen_container 分页容器
   * @param {{page:number,size:number,total:number,onChange:Function}} shen_options
   */
  function shen_adminRenderPager(shen_container, shen_options) {
    if (!shen_container) return;

    var shen_opts = shen_options || {};
    var shen_size = Number(shen_opts.size) || 8;
    var shen_total = Number(shen_opts.total) || 0;
    var shen_totalPages = Math.max(1, Math.ceil(shen_total / shen_size));
    var shen_page = Math.min(Math.max(1, Number(shen_opts.page) || 1), shen_totalPages);

    var shen_start = Math.max(1, shen_page - 2);
    var shen_end = Math.min(shen_totalPages, shen_start + 4);
    shen_start = Math.max(1, shen_end - 4);

    var shen_btnsHtml =
      '<button class="shen_admin__page-btn" type="button" data-shen-page="' +
      (shen_page - 1) +
      '"' +
      (shen_page <= 1 ? " disabled" : "") +
      ">上一页</button>";

    if (shen_start > 1) {
      shen_btnsHtml +=
        '<button class="shen_admin__page-btn" type="button" data-shen-page="1">1</button>' +
        (shen_start > 2 ? '<span class="shen_admin__page-ellipsis">…</span>' : "");
    }

    for (var shen_i = shen_start; shen_i <= shen_end; shen_i++) {
      shen_btnsHtml +=
        '<button class="shen_admin__page-btn' +
        (shen_i === shen_page ? " is-active" : "") +
        '" type="button" data-shen-page="' +
        shen_i +
        '">' +
        shen_i +
        "</button>";
    }

    if (shen_end < shen_totalPages) {
      shen_btnsHtml +=
        (shen_end < shen_totalPages - 1 ? '<span class="shen_admin__page-ellipsis">…</span>' : "") +
        '<button class="shen_admin__page-btn" type="button" data-shen-page="' +
        shen_totalPages +
        '">' +
        shen_totalPages +
        "</button>";
    }

    shen_btnsHtml +=
      '<button class="shen_admin__page-btn" type="button" data-shen-page="' +
      (shen_page + 1) +
      '"' +
      (shen_page >= shen_totalPages ? " disabled" : "") +
      ">下一页</button>";

    shen_container.innerHTML =
      '<span class="shen_admin__pager-info">共 ' +
      shen_total +
      " 条 · 第 " +
      shen_page +
      " / " +
      shen_totalPages +
      ' 页</span><span class="shen_admin__pager-btns">' +
      shen_btnsHtml +
      "</span>";

    var shen_pageBtns = shen_container.querySelectorAll("[data-shen-page]");
    for (var shen_j = 0; shen_j < shen_pageBtns.length; shen_j++) {
      shen_pageBtns[shen_j].addEventListener("click", function () {
        var shen_target = Number(this.getAttribute("data-shen-page"));
        if (!isFinite(shen_target) || shen_target < 1 || shen_target > shen_totalPages) return;
        if (shen_target === shen_page) return;
        if (typeof shen_opts.onChange === "function") shen_opts.onChange(shen_target);
      });
    }
  }

  /* ================= 弹窗 ================= */

  function shen_adminOpenDialog(shen_dialog) {
    if (!shen_dialog) return;
    if (typeof shen_dialog.showModal === "function") {
      if (!shen_dialog.open) shen_dialog.showModal();
    } else {
      shen_dialog.setAttribute("open", "open");
    }
  }

  function shen_adminCloseDialog(shen_dialog) {
    if (!shen_dialog) return;
    if (typeof shen_dialog.close === "function") {
      if (shen_dialog.open) shen_dialog.close();
    } else {
      shen_dialog.removeAttribute("open");
    }
  }

  /* ================= 导出 ================= */

  window.shen_adminGuard = shen_adminGuard;
  window.shen_adminRedirectLogin = shen_adminRedirectLogin;
  window.shen_adminLogout = shen_adminLogout;
  window.shen_adminInitLayout = shen_adminInitLayout;
  window.shen_adminGet = shen_adminGet;
  window.shen_adminPost = shen_adminPost;
  window.shen_adminPut = shen_adminPut;
  window.shen_adminDelete = shen_adminDelete;
  window.shen_adminToastError = shen_adminToastError;
  window.shen_adminReadList = shen_adminReadList;
  window.shen_adminRenderPager = shen_adminRenderPager;
  window.shen_adminOpenDialog = shen_adminOpenDialog;
  window.shen_adminCloseDialog = shen_adminCloseDialog;
})(window, document);
