/*
姓名：沈畅 | 学号：24001010931 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
家居好物 - 管理端登录脚本（shen_admin_login.js）
功能：表单校验、登录请求、管理员角色判定、登录态写入、loading 与错误提示。
依赖：shen_common.js（shen_apiPost / shen_setToken / shen_setUser / shen_getToken / shen_getUser / shen_showToast）
*/
(function (window, document) {
  "use strict";

  var shen_form = document.getElementById("shen_login_form");
  var shen_usernameInput = document.getElementById("shen_login_username");
  var shen_passwordInput = document.getElementById("shen_login_password");
  var shen_errorBox = document.getElementById("shen_login_error");
  var shen_submitBtn = document.getElementById("shen_login_submit");
  var shen_dashboardPage = "./admin-dashboard.html";

  /* ---------------- 已登录管理员直接进入后台 ---------------- */
  function shen_checkLoggedAdmin() {
    var shen_token = window.shen_getToken ? window.shen_getToken() : "";
    var shen_user = window.shen_getUser ? window.shen_getUser() : null;
    if (shen_token && shen_user && shen_user.shen_role === "admin") {
      // 补齐公共脚本 shen_requireAdmin 读取的 role 字段
      if (shen_user.role !== "admin") {
        shen_user.role = "admin";
        shen_user.username = shen_user.username || shen_user.shen_username;
        if (window.shen_setUser) window.shen_setUser(shen_user);
      }
      console.log("[家居好物][管理登录] 已存在管理员登录态，直接进入仪表盘");
      window.location.replace(shen_dashboardPage);
      return true;
    }
    return false;
  }

  /* ---------------- 提示 ---------------- */
  function shen_showError(shen_message) {
    console.error("[家居好物][管理登录] " + shen_message);
    if (shen_errorBox) {
      shen_errorBox.textContent = shen_message;
      shen_errorBox.classList.add("is-show");
    }
  }

  function shen_hideError() {
    if (shen_errorBox) {
      shen_errorBox.textContent = "";
      shen_errorBox.classList.remove("is-show");
    }
  }

  function shen_setLoading(shen_loading) {
    if (!shen_submitBtn) return;
    shen_submitBtn.disabled = shen_loading;
    shen_submitBtn.innerHTML = shen_loading
      ? '<i class="ri-loader-4-line"></i>登录中…'
      : '<i class="ri-lock-2-line"></i>登录后台';
  }

  /* ---------------- 提交登录 ---------------- */
  function shen_handleSubmit(shen_event) {
    shen_event.preventDefault();
    shen_hideError();

    var shen_username = shen_usernameInput ? shen_usernameInput.value.trim() : "";
    var shen_password = shen_passwordInput ? shen_passwordInput.value : "";

    if (!shen_username) {
      shen_showError("请输入管理员账号");
      if (shen_usernameInput) shen_usernameInput.focus();
      return;
    }
    if (!shen_password) {
      shen_showError("请输入密码");
      if (shen_passwordInput) shen_passwordInput.focus();
      return;
    }

    shen_setLoading(true);

    window
      .shen_apiPost("/api/user/login", { shen_username: shen_username, shen_password: shen_password }, false)
      .then(function (shen_res) {
        if (!shen_res || shen_res.code !== 0) {
          shen_showError((shen_res && shen_res.msg) || "登录失败，请稍后再试");
          return;
        }

        var shen_user = (shen_res.data && shen_res.data.shen_user) || null;
        var shen_token = (shen_res.data && shen_res.data.shen_token) || "";

        if (!shen_user || shen_user.shen_role !== "admin") {
          shen_showError("仅管理员可登录后台");
          return;
        }
        if (!shen_token) {
          shen_showError("登录成功但未获取到凭证，请重试");
          return;
        }

        // 兼容公共脚本 shen_requireAdmin 读取的 role / username 字段
        var shen_savedUser = {
          shen_id: shen_user.shen_id,
          shen_username: shen_user.shen_username,
          shen_email: shen_user.shen_email || "",
          shen_role: shen_user.shen_role,
          username: shen_user.shen_username,
          role: shen_user.shen_role
        };

        window.shen_setToken(shen_token);
        window.shen_setUser(shen_savedUser);
        window.shen_showToast("登录成功，正在进入管理端…");

        window.setTimeout(function () {
          window.location.replace(shen_dashboardPage);
        }, 650);
      })
      .catch(function (shen_err) {
        console.error("[家居好物][管理登录] 登录异常", shen_err);
        shen_showError("网络异常，请稍后再试");
      })
      .then(function () {
        shen_setLoading(false);
      });
  }

  /* ---------------- 初始化 ---------------- */
  function shen_init() {
    if (shen_checkLoggedAdmin()) return;
    if (shen_form) shen_form.addEventListener("submit", shen_handleSubmit);
    console.log("[家居好物][管理登录] 页面初始化完成");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", shen_init);
  } else {
    shen_init();
  }
})(window, document);
