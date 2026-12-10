/*
姓名：沈畅 | 学号：24001010931 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
家居好物 - 全站公共脚本（shen_common.js）
统一封装：接口请求、登录态、提示、返回顶部、页头渲染、URL 参数、管理端鉴权。

==================== 标准页头结构（与 shen_common.css 顶部注释一致） ====================
<header class="shen_header">
  <div class="shen_header__inner">
    <a class="shen_brand" href="./index.html">
      <span class="shen_brand__mark"><svg class="shen_brand__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.6 12 3l9 7.6"/><path d="M5.5 9.4V20h13V9.4"/><path d="M9.6 20v-5.4h4.8V20"/></svg></span>
      <span class="shen_brand__text">
        <span class="shen_brand__name">家居好物</span>
        <span class="shen_brand__slogan">原木素色生活提案</span>
      </span>
    </a>
    <nav class="shen_nav">
      <a class="shen_nav__link" href="./index.html">首页</a>
      <a class="shen_nav__link" href="./list.html">全部商品</a>
      <a class="shen_nav__link" href="./search.html">搜索</a>
      <a class="shen_nav__link" href="./ai-advisor.html">AI 顾问</a>
      <a class="shen_nav__link" href="./about.html">关于</a>
      <a class="shen_nav__link" href="./profile.html">我的</a>
      <a class="shen_nav__link" href="./admin-dashboard.html">管理端</a>
    </nav>
    <!-- 用户区由 shen_initHeader() 渲染，容器 id 固定为 shen_header_user -->
    <div class="shen_header__user" id="shen_header_user"></div>
  </div>
</header>

==================== 标准页脚结构 ====================
<footer class="shen_footer">
  <div class="shen_footer__inner">
    <div class="shen_footer__col shen_footer__col--brand">品牌区 + 简介</div>
    <div class="shen_footer__col">快捷导航链接</div>
    <div class="shen_footer__col">友情链接</div>
    <div class="shen_footer__col">沈畅 · 24001010931 / 高级网页设计 I · 三级项目</div>
  </div>
  <div class="shen_footer__bar">© 2026 家居好物 · 沈畅 24001010931</div>
</footer>
=====================================================================================
*/
(function (window, document) {
  "use strict";

  var shen_tokenKey = "shen_token";
  var shen_userKey = "shen_user";
  var shen_toastTimer = null;

  /* ================= 登录态 ================= */

  // 读取 token
  function shen_getToken() {
    return window.localStorage.getItem(shen_tokenKey) || "";
  }

  // 写入 token
  function shen_setToken(shen_token) {
    window.localStorage.setItem(shen_tokenKey, shen_token || "");
    console.log("[家居好物] token 已保存");
  }

  // 清除 token
  function shen_clearToken() {
    window.localStorage.removeItem(shen_tokenKey);
    console.log("[家居好物] token 已清除");
  }

  // 读取用户对象
  function shen_getUser() {
    var shen_raw = window.localStorage.getItem(shen_userKey);
    if (!shen_raw) return null;
    try {
      return JSON.parse(shen_raw);
    } catch (shen_err) {
      console.error("[家居好物] 用户信息解析失败", shen_err);
      return null;
    }
  }

  // 写入用户对象
  function shen_setUser(shen_user) {
    window.localStorage.setItem(shen_userKey, JSON.stringify(shen_user || null));
    console.log("[家居好物] 用户信息已保存", shen_user);
  }

  // 清除用户对象
  function shen_clearUser() {
    window.localStorage.removeItem(shen_userKey);
    console.log("[家居好物] 用户信息已清除");
  }

  /* ================= 接口请求 ================= */

  // 核心请求方法：统一 JSON 响应 { code, msg, data }
  function shen_request(shen_url, shen_options, shen_needToken, shen_redirect) {
    var shen_headers = { "Content-Type": "application/json" };
    if (shen_needToken) {
      var shen_token = shen_getToken();
      if (shen_token) shen_headers.Authorization = "Bearer " + shen_token;
    }

    var shen_fetchOptions = {
      method: (shen_options && shen_options.method) || "GET",
      headers: shen_headers,
      cache: "no-store"
    };

    if (shen_options && shen_options.body !== undefined && shen_options.body !== null) {
      shen_fetchOptions.body = JSON.stringify(shen_options.body);
    }

    console.log("[家居好物] 请求：" + shen_fetchOptions.method + " " + shen_url, {
      shen_needToken: !!shen_needToken,
      shen_body: shen_options ? shen_options.body : null
    });

    return window
      .fetch(shen_url, shen_fetchOptions)
      .then(function (shen_res) {
        if (shen_res.status === 401) {
          console.error("[家居好物] 登录状态失效（401）：" + shen_url);
          shen_clearToken();
          shen_clearUser();
          // 管理端页面调用时传入 shen_redirect = "./admin-login.html"
          var shen_target = shen_redirect || "./login.html";
          if (window.location.pathname.indexOf(shen_target.replace("./", "")) === -1) {
            window.location.href = shen_target;
          }
          return { code: 401, msg: "登录状态已失效，请重新登录", data: null };
        }

        return shen_res
          .json()
          .then(function (shen_json) {
            if (shen_json && shen_json.code === 0) {
              console.log("[家居好物] 响应：" + shen_url, shen_json);
            } else {
              console.error("[家居好物] 业务失败：" + shen_url, shen_json);
            }
            return shen_json;
          })
          .catch(function (shen_err) {
            console.error("[家居好物] 响应解析失败：" + shen_url, shen_err);
            return { code: -1, msg: "响应数据解析失败", data: null };
          });
      })
      .catch(function (shen_err) {
        console.error("[家居好物] 请求异常：" + shen_url, shen_err);
        return { code: -1, msg: "网络异常，请稍后再试", data: null };
      });
  }

  /**
   * GET 请求
   * @param {string} shen_url      接口地址（如 "/api/goods"）
   * @param {boolean} shen_needToken 是否需要携带 token（可选）
   * @param {string} shen_redirect  401 时跳转页面（可选，管理端传 "./admin-login.html"）
   * @returns {Promise<{code:number,msg:string,data:*}>}
   */
  function shen_apiGet(shen_url, shen_needToken, shen_redirect) {
    return shen_request(shen_url, { method: "GET" }, shen_needToken, shen_redirect);
  }

  /**
   * POST 请求
   * @param {string} shen_url        接口地址
   * @param {object} shen_body       请求体对象
   * @param {boolean} shen_needToken 是否需要携带 token
   * @param {string} shen_redirect   401 时跳转页面（可选）
   * @returns {Promise<{code:number,msg:string,data:*}>}
   */
  function shen_apiPost(shen_url, shen_body, shen_needToken, shen_redirect) {
    return shen_request(
      shen_url,
      { method: "POST", body: shen_body || {} },
      shen_needToken,
      shen_redirect
    );
  }

  /* ================= 工具函数 ================= */

  // 转义 HTML，防止 XSS
  function shen_escapeHtml(shen_str) {
    if (shen_str === null || shen_str === undefined) return "";
    return String(shen_str).replace(/[&<>"']/g, function (shen_char) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      }[shen_char];
    });
  }

  // 价格格式化：1234.5 → ¥1,234.50
  function shen_formatPrice(shen_num) {
    var shen_value = Number(shen_num);
    if (!isFinite(shen_value)) return "¥0.00";
    return "¥" + shen_value.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  // 轻提示：type 取值 success / error
  function shen_showToast(shen_msg, shen_type) {
    var shen_toast = document.getElementById("shen_toast");
    if (!shen_toast) {
      shen_toast = document.createElement("div");
      shen_toast.id = "shen_toast";
      shen_toast.className = "shen_toast";
      shen_toast.innerHTML = '<i class="ri-checkbox-circle-line"></i><span class="shen_toast__text"></span>';
      document.body.appendChild(shen_toast);
    }

    var shen_isError = shen_type === "error";
    var shen_text = shen_toast.querySelector(".shen_toast__text");
    var shen_icon = shen_toast.querySelector("i");

    shen_toast.className = "shen_toast " + (shen_isError ? "shen_toast--error" : "shen_toast--success");
    if (shen_text) shen_text.textContent = shen_msg || "";
    if (shen_icon) shen_icon.className = shen_isError ? "iconfont icon-tongzhi" : "ri-checkbox-circle-line";

    // 强制重排，保证重复调用时动画可以重新播放
    void shen_toast.offsetWidth;
    shen_toast.classList.add("is-show");

    if (shen_toastTimer) window.clearTimeout(shen_toastTimer);
    shen_toastTimer = window.setTimeout(function () {
      shen_toast.classList.remove("is-show");
    }, 2600);

    console.log("[家居好物] 提示（" + (shen_isError ? "错误" : "成功") + "）：" + (shen_msg || ""));
  }

  // 读取 URL 查询参数
  function shen_getQuery(shen_name) {
    var shen_value = new window.URLSearchParams(window.location.search).get(shen_name);
    console.log("[家居好物] URL 参数 " + shen_name + "：" + shen_value);
    return shen_value;
  }

  /* ================= 返回顶部 ================= */

  function shen_initBackToTop() {
    var shen_btn = document.getElementById("shen_backtop");
    if (!shen_btn) {
      shen_btn = document.createElement("button");
      shen_btn.id = "shen_backtop";
      shen_btn.type = "button";
      shen_btn.className = "shen_backtop";
      shen_btn.setAttribute("aria-label", "返回顶部");
      shen_btn.innerHTML = '<i class="ri-arrow-up-line"></i>';
      document.body.appendChild(shen_btn);
    }

    function shen_toggleBackTop() {
      var shen_top = window.pageYOffset || document.documentElement.scrollTop || 0;
      if (shen_top > 320) {
        shen_btn.classList.add("is-show");
      } else {
        shen_btn.classList.remove("is-show");
      }
    }

    window.addEventListener("scroll", shen_toggleBackTop, { passive: true });
    shen_btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
      console.log("[家居好物] 返回顶部");
    });

    shen_toggleBackTop();
    console.log("[家居好物] 返回顶部按钮已初始化");
  }

  /* ================= 页头 ================= */

  // 当前页面文件名（如 list.html）
  function shen_getCurrentPage() {
    var shen_file = window.location.pathname.split("/").pop();
    return shen_file || "index.html";
  }

  // 退出登录
  function shen_logout() {
    shen_clearToken();
    shen_clearUser();
    console.log("[家居好物] 已退出登录，返回首页");
    window.location.href = "./index.html";
  }

  function shen_initHeader() {
    var shen_userBox = document.getElementById("shen_header_user");
    var shen_token = shen_getToken();
    var shen_user = shen_getUser();
    var shen_isLogin = !!(shen_token && shen_user);

    if (shen_userBox) {
      if (shen_isLogin) {
        var shen_name = shen_escapeHtml(
          shen_user.username || shen_user.name || shen_user.nickname || "用户"
        );
        shen_userBox.innerHTML =
          '<span class="shen_header__hello"><i class="iconfont icon-gerenzhongxin "></i>你好，<strong>' +
          shen_name +
          "</strong></span>" +
          '<a class="shen_header__link" href="./profile.html">我的</a>' +
          '<a class="shen_header__link" href="./admin-dashboard.html">管理端</a>' +
          '<button class="shen_header__link shen_header__logout" type="button">退出</button>';

        var shen_logoutBtn = shen_userBox.querySelector(".shen_header__logout");
        if (shen_logoutBtn) shen_logoutBtn.addEventListener("click", shen_logout);
      } else {
        shen_userBox.innerHTML =
          '<a class="shen_user-entry" href="./login.html">' +
          '<i class="iconfont icon-gerenzhongxin " aria-hidden="true"></i>' +
          "<span>登录家居好物账号</span></a>";
      }
    }

    // 当前页导航高亮
    var shen_current = shen_getCurrentPage();
    var shen_links = document.querySelectorAll(".shen_nav__link");
    for (var shen_i = 0; shen_i < shen_links.length; shen_i++) {
      var shen_href = (shen_links[shen_i].getAttribute("href") || "").split("?")[0];
      var shen_target = shen_href.split("/").pop();
      if (shen_target && shen_target === shen_current) {
        shen_links[shen_i].classList.add("shen_nav__link--active");
      }
    }

    console.log("[家居好物] 页头已渲染：" + (shen_isLogin ? "已登录" : "未登录"), shen_user);
  }

  /* ================= 管理端鉴权 ================= */

  function shen_requireAdmin() {
    var shen_token = shen_getToken();
    var shen_user = shen_getUser();

    if (!shen_token || !shen_user || shen_user.role !== "admin") {
      console.error("[家居好物] 无管理员权限，跳转 admin-login.html");
      window.location.replace("./admin-login.html");
      return false;
    }

    console.log("[家居好物] 管理员鉴权通过", shen_user);
    return true;
  }

  /* ================= 导出与初始化 ================= */

  window.shen_apiGet = shen_apiGet;
  window.shen_apiPost = shen_apiPost;
  window.shen_getToken = shen_getToken;
  window.shen_setToken = shen_setToken;
  window.shen_clearToken = shen_clearToken;
  window.shen_getUser = shen_getUser;
  window.shen_setUser = shen_setUser;
  window.shen_clearUser = shen_clearUser;
  window.shen_escapeHtml = shen_escapeHtml;
  window.shen_formatPrice = shen_formatPrice;
  window.shen_showToast = shen_showToast;
  window.shen_getQuery = shen_getQuery;
  window.shen_logout = shen_logout;
  window.shen_initHeader = shen_initHeader;
  window.shen_initBackToTop = shen_initBackToTop;
  window.shen_requireAdmin = shen_requireAdmin;

  function shen_initCommon() {
    console.log("[家居好物] 公共脚本已加载");
    shen_initHeader();
    shen_initBackToTop();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", shen_initCommon);
  } else {
    shen_initCommon();
  }
})(window, document);
