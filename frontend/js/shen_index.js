/*
姓名：沈畅 | 学号：24001010931 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
*/

(function () {
  "use strict";

  /* ---------------- 项目信息 ---------------- */
  var shen_projectInfo = {
    shen_name: "沈畅",
    shen_studentId: "24001010931",
    shen_projectName: "素物家居",
    shen_category: "自选"
  };

  /* ---------------- 页面清单（新建页面后在此追加） ---------------- */
  var shen_pageList = [
    {
      shen_title: "首页",
      shen_href: "./index.html",
      shen_desc: "项目概览、个人信息与全部页面入口导航。"
    }
  ];

  /* ---------------- 渲染页面导航 ---------------- */
  function shen_renderNavigation() {
    var shen_grid = document.getElementById("shen_nav_grid");
    var shen_count = document.getElementById("shen_nav_count");
    if (!shen_grid) return;

    var shen_html = "";
    shen_pageList.forEach(function (shen_page, shen_index) {
      shen_html +=
        '<a class="shen_nav__card" href="' + shen_page.shen_href + '">' +
          '<span class="shen_nav__index">' + ("0" + (shen_index + 1)).slice(-2) + "</span>" +
          '<span class="shen_nav__name">' + shen_page.shen_title + "</span>" +
          '<span class="shen_nav__desc">' + shen_page.shen_desc + "</span>" +
          '<span class="shen_nav__go">进入页面 <span>→</span></span>' +
        "</a>";
    });

    shen_grid.innerHTML = shen_html;
    if (shen_count) {
      shen_count.textContent = "共 " + shen_pageList.length + " 个页面";
    }

    console.log("[素物家居] 页面导航渲染完成：", shen_pageList);
  }

  /* ---------------- 页脚年份 ---------------- */
  function shen_renderFooterYear() {
    var shen_year = document.getElementById("shen_footer_year");
    if (!shen_year) return;
    var shen_nowYear = new Date().getFullYear();
    shen_year.textContent = "© " + shen_nowYear + " 素物家居";
  }

  /* ---------------- Canvas 背景动画 ---------------- */
  function shen_initCanvas() {
    var shen_canvas = document.getElementById("shen_canvas");
    if (!shen_canvas) return;

    var shen_ctx = shen_canvas.getContext("2d");
    var shen_dpr = Math.min(window.devicePixelRatio || 1, 2);
    var shen_width = 0;
    var shen_height = 0;
    var shen_dots = [];
    var shen_rafId = 0;
    var shen_mouse = { shen_x: -9999, shen_y: -9999 };

    function shen_resize() {
      shen_width = window.innerWidth;
      shen_height = window.innerHeight;
      shen_canvas.width = shen_width * shen_dpr;
      shen_canvas.height = shen_height * shen_dpr;
      shen_canvas.style.width = shen_width + "px";
      shen_canvas.style.height = shen_height + "px";
      shen_ctx.setTransform(shen_dpr, 0, 0, shen_dpr, 0, 0);
      shen_createDots();
    }

    function shen_createDots() {
      var shen_total = Math.round((shen_width * shen_height) / 26000);
      shen_total = Math.max(28, Math.min(90, shen_total));
      shen_dots = [];
      for (var shen_i = 0; shen_i < shen_total; shen_i++) {
        shen_dots.push({
          shen_x: Math.random() * shen_width,
          shen_y: Math.random() * shen_height,
          shen_vx: (Math.random() - 0.5) * 0.28,
          shen_vy: (Math.random() - 0.5) * 0.28,
          shen_r: Math.random() * 1.8 + 0.9
        });
      }
    }

    function shen_draw() {
      shen_ctx.clearRect(0, 0, shen_width, shen_height);

      // 连线
      for (var shen_i = 0; shen_i < shen_dots.length; shen_i++) {
        var shen_a = shen_dots[shen_i];
        for (var shen_j = shen_i + 1; shen_j < shen_dots.length; shen_j++) {
          var shen_b = shen_dots[shen_j];
          var shen_dx = shen_a.shen_x - shen_b.shen_x;
          var shen_dy = shen_a.shen_y - shen_b.shen_y;
          var shen_dist = Math.sqrt(shen_dx * shen_dx + shen_dy * shen_dy);
          if (shen_dist < 130) {
            shen_ctx.strokeStyle = "rgba(138, 113, 88, " + (0.16 * (1 - shen_dist / 130)).toFixed(3) + ")";
            shen_ctx.lineWidth = 0.7;
            shen_ctx.beginPath();
            shen_ctx.moveTo(shen_a.shen_x, shen_a.shen_y);
            shen_ctx.lineTo(shen_b.shen_x, shen_b.shen_y);
            shen_ctx.stroke();
          }
        }
      }

      // 圆点
      for (var shen_k = 0; shen_k < shen_dots.length; shen_k++) {
        var shen_dot = shen_dots[shen_k];

        var shen_mdx = shen_dot.shen_x - shen_mouse.shen_x;
        var shen_mdy = shen_dot.shen_y - shen_mouse.shen_y;
        var shen_mdist = Math.sqrt(shen_mdx * shen_mdx + shen_mdy * shen_mdy);
        if (shen_mdist < 160 && shen_mdist > 0.1) {
          shen_dot.shen_x += (shen_mdx / shen_mdist) * 0.5;
          shen_dot.shen_y += (shen_mdy / shen_mdist) * 0.5;
        }

        shen_dot.shen_x += shen_dot.shen_vx;
        shen_dot.shen_y += shen_dot.shen_vy;

        if (shen_dot.shen_x < -20) shen_dot.shen_x = shen_width + 20;
        if (shen_dot.shen_x > shen_width + 20) shen_dot.shen_x = -20;
        if (shen_dot.shen_y < -20) shen_dot.shen_y = shen_height + 20;
        if (shen_dot.shen_y > shen_height + 20) shen_dot.shen_y = -20;

        shen_ctx.beginPath();
        shen_ctx.arc(shen_dot.shen_x, shen_dot.shen_y, shen_dot.shen_r, 0, Math.PI * 2);
        shen_ctx.fillStyle = "rgba(160, 133, 104, 0.42)";
        shen_ctx.fill();
      }

      shen_rafId = window.requestAnimationFrame(shen_draw);
    }

    window.addEventListener("resize", shen_resize);
    window.addEventListener("mousemove", function (shen_event) {
      shen_mouse.shen_x = shen_event.clientX;
      shen_mouse.shen_y = shen_event.clientY;
    });
    window.addEventListener("mouseout", function () {
      shen_mouse.shen_x = -9999;
      shen_mouse.shen_y = -9999;
    });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        window.cancelAnimationFrame(shen_rafId);
      } else {
        shen_rafId = window.requestAnimationFrame(shen_draw);
      }
    });

    shen_resize();
    shen_draw();
  }

  /* ---------------- 初始化 ---------------- */
  function shen_init() {
    console.log("[素物家居] 项目信息：", shen_projectInfo);
    shen_renderNavigation();
    shen_renderFooterYear();
    shen_initCanvas();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", shen_init);
  } else {
    shen_init();
  }
})();
