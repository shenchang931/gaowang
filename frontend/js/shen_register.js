/*
姓名：沈畅 | 学号：24001010931 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
家居好物 - 注册页脚本（shen_register.js）
功能：注册表单校验、密码显示切换、注册请求与跳转登录
*/
(function (window, document) {
  "use strict";

  var shen_usernameReg = /^[A-Za-z0-9_]{3,20}$/;
  var shen_emailReg = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

  var shen_el = {
    form: document.getElementById("shen_register_form"),
    username: document.getElementById("shen_register_username"),
    usernameField: document.getElementById("shen_register_username_field"),
    usernameErr: document.getElementById("shen_register_username_err"),
    email: document.getElementById("shen_register_email"),
    emailField: document.getElementById("shen_register_email_field"),
    emailErr: document.getElementById("shen_register_email_err"),
    password: document.getElementById("shen_register_password"),
    passwordField: document.getElementById("shen_register_password_field"),
    passwordErr: document.getElementById("shen_register_password_err"),
    confirm: document.getElementById("shen_register_confirm"),
    confirmField: document.getElementById("shen_register_confirm_field"),
    confirmErr: document.getElementById("shen_register_confirm_err"),
    error: document.getElementById("shen_register_error"),
    errorText: document.getElementById("shen_register_error_text"),
    submit: document.getElementById("shen_register_submit"),
    spinner: document.getElementById("shen_register_spinner"),
    submitText: document.getElementById("shen_register_submit_text")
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
    shen_setFieldError(shen_el.emailField, shen_el.emailErr, "");
    shen_setFieldError(shen_el.passwordField, shen_el.passwordErr, "");
    shen_setFieldError(shen_el.confirmField, shen_el.confirmErr, "");
    if (shen_el.error) shen_el.error.hidden = true;
    if (shen_el.errorText) shen_el.errorText.textContent = "";
  }

  function shen_showFormError(shen_msg) {
    if (!shen_el.error || !shen_el.errorText) return;
    shen_el.errorText.textContent = shen_msg || "注册失败，请稍后再试";
    shen_el.error.hidden = false;
  }

  // 校验通过返回请求体，否则返回 null
  function shen_validate() {
    var shen_username = String(shen_el.username.value || "").trim();
    var shen_email = String(shen_el.email.value || "").trim();
    var shen_password = String(shen_el.password.value || "");
    var shen_confirm = String(shen_el.confirm.value || "");
    var shen_ok = true;

    if (!shen_username) {
      shen_setFieldError(shen_el.usernameField, shen_el.usernameErr, "请输入用户名");
      shen_ok = false;
    } else if (!shen_usernameReg.test(shen_username)) {
      shen_setFieldError(shen_el.usernameField, shen_el.usernameErr, "用户名需为 3-20 位字母、数字或下划线");
      shen_ok = false;
    } else {
      shen_setFieldError(shen_el.usernameField, shen_el.usernameErr, "");
    }

    if (!shen_email) {
      shen_setFieldError(shen_el.emailField, shen_el.emailErr, "请输入邮箱");
      shen_ok = false;
    } else if (!shen_emailReg.test(shen_email)) {
      shen_setFieldError(shen_el.emailField, shen_el.emailErr, "邮箱格式不正确");
      shen_ok = false;
    } else {
      shen_setFieldError(shen_el.emailField, shen_el.emailErr, "");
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

    if (!shen_confirm) {
      shen_setFieldError(shen_el.confirmField, shen_el.confirmErr, "请再次输入密码");
      shen_ok = false;
    } else if (shen_confirm !== shen_password) {
      shen_setFieldError(shen_el.confirmField, shen_el.confirmErr, "两次输入的密码不一致");
      shen_ok = false;
    } else {
      shen_setFieldError(shen_el.confirmField, shen_el.confirmErr, "");
    }

    if (!shen_ok) return null;
    return {
      shen_username: shen_username,
      shen_password: shen_password,
      shen_email: shen_email
    };
  }

  /* ================= 加载态 ================= */

  function shen_setLoading(shen_isLoading) {
    shen_submitting = !!shen_isLoading;
    if (shen_el.submit) {
      shen_el.submit.disabled = shen_submitting;
      shen_el.submit.classList.toggle("is-disabled", shen_submitting);
    }
    if (shen_el.spinner) shen_el.spinner.hidden = !shen_submitting;
    if (shen_el.submitText) shen_el.submitText.textContent = shen_submitting ? "注册中…" : "注册";
    console.log("[家居好物][注册] 按钮状态：" + (shen_submitting ? "注册中" : "可再次提交"));
  }

  /* ================= 注册 ================= */

  function shen_handleSubmit(shen_event) {
    shen_event.preventDefault();
    if (shen_submitting) return;

    shen_clearErrors();
    var shen_body = shen_validate();
    if (!shen_body) {
      console.error("[家居好物][注册] 表单校验未通过，已阻止请求");
      return;
    }

    shen_setLoading(true);
    window
      .shen_apiPost("/api/user/register", shen_body)
      .then(function (shen_res) {
        if (!shen_res || shen_res.code !== 0) {
          console.error("[家居好物][注册] 注册失败：", shen_res);
          var shen_msg = (shen_res && shen_res.msg) || "注册失败，请稍后再试";
          if (shen_msg.indexOf("用户名") !== -1) {
            shen_setFieldError(shen_el.usernameField, shen_el.usernameErr, shen_msg);
          }
          shen_showFormError(shen_msg);
          window.shen_showToast(shen_msg, "error");
          shen_setLoading(false);
          return;
        }

        console.log("[家居好物][注册] 注册成功：", shen_res);
        window.shen_showToast("注册成功，即将前往登录…");
        var shen_target = "./login.html?username=" + encodeURIComponent(shen_body.shen_username);
        window.setTimeout(function () {
          window.location.href = shen_target;
        }, 800);
      })
      .catch(function (shen_err) {
        console.error("[家居好物][注册] 请求异常：", shen_err);
        shen_showFormError("网络异常，请稍后再试");
        shen_setLoading(false);
      });
  }

  /* ================= 密码显示切换 ================= */

  function shen_bindToggles() {
    var shen_toggles = document.querySelectorAll(".shen_register__toggle");
    for (var shen_i = 0; shen_i < shen_toggles.length; shen_i++) {
      shen_toggles[shen_i].addEventListener("click", function () {
        var shen_input = document.getElementById(this.getAttribute("data-shen-target"));
        if (!shen_input) return;
        var shen_isText = shen_input.type === "text";
        shen_input.type = shen_isText ? "password" : "text";
        this.setAttribute("aria-pressed", shen_isText ? "false" : "true");
        this.setAttribute("aria-label", shen_isText ? "显示密码" : "隐藏密码");
        var shen_icon = this.querySelector("i");
        if (shen_icon) shen_icon.className = shen_isText ? "ri-eye-line" : "ri-eye-off-line";
        console.log("[家居好物][注册] 密码框 " + shen_input.id + (shen_isText ? " 已隐藏" : " 已显示"));
      });
    }
  }

  /* ================= 初始化 ================= */

  function shen_init() {
    if (!shen_el.form) return;

    shen_el.form.addEventListener("submit", shen_handleSubmit);
    shen_bindToggles();

    shen_el.username.addEventListener("input", function () {
      shen_setFieldError(shen_el.usernameField, shen_el.usernameErr, "");
      shen_el.error.hidden = true;
    });
    shen_el.email.addEventListener("input", function () {
      shen_setFieldError(shen_el.emailField, shen_el.emailErr, "");
      shen_el.error.hidden = true;
    });
    shen_el.password.addEventListener("input", function () {
      shen_setFieldError(shen_el.passwordField, shen_el.passwordErr, "");
      shen_el.error.hidden = true;
    });
    shen_el.confirm.addEventListener("input", function () {
      shen_setFieldError(shen_el.confirmField, shen_el.confirmErr, "");
      shen_el.error.hidden = true;
    });

    console.log("[家居好物][注册] 页面初始化完成");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", shen_init);
  } else {
    shen_init();
  }
})(window, document);
