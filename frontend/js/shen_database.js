/*
姓名：沈畅 | 学号：24001010931 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
*/

(function () {
  "use strict";

  var shen_apiUrl = "/api/shen_database_test";

  var shen_form = document.getElementById("shen_db_form");
  var shen_userInput = document.getElementById("shen_db_user");
  var shen_passwordInput = document.getElementById("shen_db_password");
  var shen_submitBtn = document.getElementById("shen_db_submit");
  var shen_resultBox = document.getElementById("shen_db_result");
  var shen_resultIcon = document.getElementById("shen_db_result_icon");
  var shen_resultText = document.getElementById("shen_db_result_text");

  /* ---------------- 结果提示 ---------------- */
  function shen_showResult(shen_type, shen_message) {
    shen_resultBox.hidden = false;
    shen_resultBox.className = "shen_result shen_result--" + shen_type;
    shen_resultIcon.textContent = shen_type === "success" ? "✓" : "!";
    shen_resultText.textContent = shen_message;
  }

  /* ---------------- 连接状态 ---------------- */
  function shen_setLoading(shen_loading) {
    shen_submitBtn.disabled = shen_loading;
    shen_submitBtn.textContent = shen_loading ? "正在连接..." : "连接数据库";
  }

  /* ---------------- 提交连接测试 ---------------- */
  function shen_handleSubmit(shen_event) {
    shen_event.preventDefault();

    var shen_user = shen_userInput.value.trim();
    var shen_password = shen_passwordInput.value;

    if (!shen_user) {
      shen_showResult("error", "请输入用户名");
      console.error("[素物家居][数据库测试] 用户名为空");
      return;
    }

    if (!shen_password) {
      shen_showResult("error", "请输入密码");
      console.error("[素物家居][数据库测试] 密码为空");
      return;
    }

    shen_setLoading(true);

    fetch(shen_apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ shen_user: shen_user, shen_password: shen_password })
    })
      .then(function (shen_response) {
        return shen_response.json();
      })
      .then(function (shen_data) {
        console.log("[素物家居][数据库测试] 接口返回：", shen_data);

        if (shen_data.code === 0) {
          var shen_info = shen_data.data || {};
          shen_showResult(
            "success",
            "连接成功！数据库版本 " + (shen_info.shen_version || "-") +
              "（" + (shen_info.shen_host || "localhost") + ":" + (shen_info.shen_port || 3306) + "）"
          );
        } else {
          shen_showResult("error", shen_data.msg || "连接失败");
          console.error("[素物家居][数据库测试] 连接失败：", shen_data.msg);
        }
      })
      .catch(function (shen_err) {
        shen_showResult("error", "请求接口失败，请确认后台服务已启动");
        console.error("[素物家居][数据库测试] 请求接口失败：", shen_err);
      })
      .finally(function () {
        shen_setLoading(false);
      });
  }

  if (shen_form) {
    shen_form.addEventListener("submit", shen_handleSubmit);
    console.log("[素物家居][数据库测试] 页面加载完成，接口地址：", shen_apiUrl);
  }
})();
