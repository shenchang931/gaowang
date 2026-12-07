/*
姓名：沈畅 | 学号：24001010931 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
家居好物 - 登录页脚本（shen_login.js）
功能：表单校验、密码显示切换、登录请求、登录态保存与跳转
*/
(function (window, document) {
  "use strict";

  var shen_el = {
    form: document.getElementById("shen_login_form"),
    username: document.getElementById("shen_login_username"),
    usernameField: document.getElementById("shen_login_username_field"),
    usernameErr: document.getElementById("shen_login_username_err"),
    password: document.getElementById("shen_login_password"),
    passwordField: document.getElementById("shen_login_password_field"),
    passwordErr: document.getElementById("shen_login_password_err"),
    toggle: document.getElementById("shen_login_toggle"),
    error: document.getElementById("shen_login_error"),
    errorText: document.getElementById("shen_login_error_text"),
    submit: document.getElementById("shen_login_submit"),
    spinner: document.getElementById("shen_login_spinner"),
    submitText: document.getElementById("shen_login_submit_text")
  };

  var shen_submitting = false;

  /* ================= 提示与校验 ================= */

  function shen_setFieldError(shen_field, shen_errEl, shen_msg) {
    if (!shen_field || !shen_errEl) return;
    if (shen_msg) {
      shen_field.classList.add("is-error");
      shen_errEl.textContent = shen_msg;
      shen_errEl.hidden = false;
    } else {
      shen_field.classList.remove("is-error");
      shen_errEl.textContent = "";
      shen_errEl.hidden = true;
    }
  }

  function shen_clearErrors() {
    shen_setFieldError(shen_el.usernameField, shen_el.usernameErr, "");
    shen_setFieldError(shen_el.passwordField, shen_el.passwordErr, "");
    if (shen_el.error) shen_el.error.hidden = true;
    if (shen_el.errorText) shen_el.errorText.textContent = "";
  }

  function shen_showFormError(shen_msg) {
    if (!shen_el.error || !shen_el.errorText) return;
    shen_el.errorText.textContent = shen_msg || "登录失败，请稍后再试";
    shen_el.error.hidden = false;
  }

  // 校验通过返回请求体，否则返回 null
  function shen_validate() {
    var shen_username = String(shen_el.username.value || "").trim();
    var shen_password = String(shen_el.password.value || "");
    var shen_ok = true;

    if (!shen_username) {
      shen_setFieldError(shen_el.usernameField, shen_el.usernameErr, "请输入用户名");
      shen_ok = false;
    } else if (shen_username.length < 3 || shen_username.length > 20) {
      shen_setFieldError(shen_el.usernameField, shen_el.usernameErr, "用户名长度需为 3-20 位");
      shen_ok = false;
    } else {
      shen_setFieldError(shen_el.usernameField, shen_el.usernameErr, "");
    }

    if (!shen_password) {
      shen_setFieldError(shen_el.passwordField, shen_el.passwordErr, "请输入密码");
      shen_ok = false;
    } else if (shen_password.length < 6 || shen_password.length > 20) {
      shen_setFieldError(shen_el.passwordField, shen_el.passwordErr, "密码长度需为 6-20 位");
      shen_ok = false;
    } else {
      shen_setFieldError(shen_el.passwordField, shen_el.passwordErr, "");
    }

    if (!shen_ok) return null;
    return { shen_username: shen_username, shen_password: shen_password };
  }

  /* ================= 加载态 ================= */

  function shen_setLoading(shen_isLoading) {
    shen_submitting = !!shen_isLoading;
    if (shen_el.submit) {
      shen_el.submit.disabled = shen_submitting;
      shen_el.submit.classList.toggle("is-disabled", shen_submitting);
    }
    if (shen_el.spinner) shen_el.spinner.hidden = !shen_submitting;
    if (shen_el.submitText) shen_el.submitText.textContent = shen_submitting ? "登录中…" : "登录";
    console.log("[家居好物][登录] 按钮状态：" + (shen_submitting ? "登录中" : "可再次提交"));
  }

  /* ================= 登录 ================= */

  function shen_handleSubmit(shen_event) {
    shen_event.preventDefault();
    if (shen_submitting) return;

    shen_clearErrors();
    var shen_body = shen_validate();
    if (!shen_body) {
      console.error("[家居好物][登录] 表单校验未通过，已阻止请求");
      return;
    }

    shen_setLoading(true);
    window
      .shen_apiPost("/api/user/login", shen_body)
      .then(function (shen_res) {
        if (!shen_res || shen_res.code !== 0 || !shen_res.data) {
          console.error("[家居好物][登录] 登录失败：", shen_res);
          shen_showFormError((shen_res && shen_res.msg) || "用户名或密码错误");
          window.shen_showToast((shen_res && shen_res.msg) || "用户名或密码错误", "error");
          shen_setLoading(false);
          return;
        }

        var shen_data = shen_res.data;
        var shen_user = shen_data.shen_user || {};
        var shen_role = shen_user.shen_role || "user";

        window.shen_setToken(shen_data.shen_token || "");
        // 同时保留 shen_ 前缀字段与公共页头使用的 username / role 别名
        window.shen_setUser({
          shen_id: shen_user.shen_id,
          shen_username: shen_user.shen_username,
          shen_email: shen_user.shen_email || "",
          shen_role: shen_role,
          username: shen_user.shen_username,
          role: shen_role
        });

        console.log("[家居好物][登录] 登录成功：", shen_res);
        window.shen_showToast("登录成功，正在跳转…");

        var shen_target = shen_role === "admin" ? "./admin-dashboard.html" : "./index.html";
        window.setTimeout(function () {
          window.location.href = shen_target;
        }, 600);
      })
      .catch(function (shen_err) {
        console.error("[家居好物][登录] 请求异常：", shen_err);
        shen_showFormError("网络异常，请稍后再试");
        shen_setLoading(false);
      });
  }

  /* ================= 密码显示切换 ================= */

  function shen_togglePassword() {
    var shen_isText = shen_el.password.type === "text";
    shen_el.password.type = shen_isText ? "password" : "text";
    if (shen_el.toggle) {
      shen_el.toggle.setAttribute("aria-pressed", shen_isText ? "false" : "true");
      shen_el.toggle.setAttribute("aria-label", shen_isText ? "显示密码" : "隐藏密码");
      var shen_icon = shen_el.toggle.querySelector("i");
      if (shen_icon) shen_icon.className = shen_isText ? "ri-eye-line" : "ri-eye-off-line";
    }
    console.log("[家居好物][登录] 密码" + (shen_isText ? "已隐藏" : "已显示"));
  }

  /* ================= 初始化 ================= */

  function shen_init() {
    if (!shen_el.form) return;

    // 已登录：提示并返回首页
    if (window.shen_getToken() && window.shen_getUser()) {
      console.log("[家居好物][登录] 当前已是登录状态，返回首页");
      window.shen_showToast("你已登录，正在前往首页…");
      window.setTimeout(function () {
        window.location.href = "./index.html";
      }, 900);
      return;
    }

    // 注册成功后回跳带来的用户名预填
    var shen_prefill = window.shen_getQuery("username");
    if (shen_prefill && shen_el.username) {
      shen_el.username.value = shen_prefill;
      console.log("[家居好物][登录] 已预填用户名：" + shen_prefill);
    }

    shen_el.form.addEventListener("submit", shen_handleSubmit);
    if (shen_el.toggle) shen_el.toggle.addEventListener("click", shen_togglePassword);

    shen_el.username.addEventListener("input", function () {
      shen_setFieldError(shen_el.usernameField, shen_el.usernameErr, "");
      shen_el.error.hidden = true;
    });
    shen_el.password.addEventListener("input", function () {
      shen_setFieldError(shen_el.passwordField, shen_el.passwordErr, "");
      shen_el.error.hidden = true;
    });

    console.log("[家居好物][登录] 页面初始化完成");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", shen_init);
  } else {
    shen_init();
  }
})(window, document);
