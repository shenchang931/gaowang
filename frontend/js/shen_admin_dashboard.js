/*
姓名：沈畅 | 学号：24001010931 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
家居好物 - 管理端仪表盘脚本（shen_admin_dashboard.js）
功能：管理员鉴权、统计卡片渲染、ECharts 饼图（各分类商品数量）与折线图（近 7 天 AI 咨询量）。
数据来源：GET /api/admin/stat/dashboard
依赖：shen_common.js、shen_admin_common.js、echarts.min.js
*/
(function (window, document) {
  "use strict";

  var shen_user = window.shen_adminGuard();
  if (!shen_user) return;

  window.shen_adminInitLayout({ active: "dashboard", title: "仪表盘", user: shen_user });

  var shen_statsBox = document.getElementById("shen_admin_stats");
  var shen_errorBox = document.getElementById("shen_admin_error");
  var shen_categoryChart = null;
  var shen_chatChart = null;
  var shen_pieColors = ["#8a7158", "#c9b39a", "#a98f74", "#d8c6ae", "#8d9882", "#b4a58f", "#9c8a76"];

  /* ---------------- 错误提示 ---------------- */
  function shen_showError(shen_message) {
    console.error("[家居好物][仪表盘] " + shen_message);
    if (shen_errorBox) {
      shen_errorBox.textContent = shen_message;
      shen_errorBox.classList.add("is-show");
    }
  }

  function shen_toNumber(shen_value) {
    var shen_num = Number(shen_value);
    return isFinite(shen_num) ? shen_num : 0;
  }

  /* ---------------- 统计卡片 ---------------- */
  function shen_renderStats(shen_data) {
    if (!shen_statsBox) return;

    var shen_cards = [
      {
        shen_label: "商品总数",
        shen_value: shen_toNumber(shen_data.shen_goodsCount),
        shen_icon: "ri-shopping-bag-3-line"
      },
      {
        shen_label: "分类数",
        shen_value: shen_toNumber(shen_data.shen_categoryCount),
        shen_icon: "ri-price-tag-3-line"
      },
      {
        shen_label: "用户数",
        shen_value: shen_toNumber(shen_data.shen_userCount),
        shen_icon: "ri-user-settings-line"
      },
      {
        shen_label: "AI 咨询次数",
        shen_value: shen_toNumber(shen_data.shen_chatCount),
        shen_icon: "ri-robot-2-line"
      }
    ];

    var shen_html = "";
    for (var shen_i = 0; shen_i < shen_cards.length; shen_i++) {
      var shen_card = shen_cards[shen_i];
      shen_html +=
        '<article class="shen_admin__stat">' +
        '<span class="shen_admin__stat-icon"><i class="' +
        shen_card.shen_icon +
        '"></i></span>' +
        '<div><p class="shen_admin__stat-label">' +
        shen_card.shen_label +
        '</p><p class="shen_admin__stat-value">' +
        shen_card.shen_value.toLocaleString("zh-CN") +
        "</p></div></article>";
    }
    shen_statsBox.innerHTML = shen_html;

    console.log("[家居好物][仪表盘] 统计卡片渲染完成", shen_cards);
  }

  /* ---------------- 饼图：各分类商品数量 ---------------- */
  function shen_renderCategoryChart(shen_categoryStat) {
    var shen_dom = document.getElementById("shen_chart_category");
    var shen_sub = document.getElementById("shen_chart_category_sub");
    var shen_list = Array.isArray(shen_categoryStat) ? shen_categoryStat : [];
    if (!shen_dom) return;

    if (shen_sub) shen_sub.textContent = "共 " + shen_list.length + " 个分类";

    if (typeof window.echarts === "undefined") {
      shen_showError("ECharts 资源未加载，无法绘制分类图表");
      return;
    }

    var shen_total = 0;
    var shen_pieData = [];
    for (var shen_i = 0; shen_i < shen_list.length; shen_i++) {
      var shen_value = shen_toNumber(shen_list[shen_i].shen_value);
      shen_total += shen_value;
      shen_pieData.push({ name: shen_list[shen_i].shen_name || "未命名", value: shen_value });
    }

    shen_categoryChart = shen_categoryChart || window.echarts.init(shen_dom);
    shen_categoryChart.setOption(
      {
        color: shen_pieColors,
        tooltip: {
          trigger: "item",
          formatter: "{b}：{c} 件（{d}%）"
        },
        legend: {
          bottom: 4,
          icon: "circle",
          itemWidth: 9,
          itemHeight: 9,
          textStyle: { color: "#6f665c", fontSize: 12 }
        },
        title: {
          text: String(shen_total),
          subtext: "商品总数",
          left: "center",
          top: "38%",
          textStyle: { color: "#2f2a25", fontSize: 24, fontWeight: 600 },
          subtextStyle: { color: "#9a9086", fontSize: 12 }
        },
        series: [
          {
            name: "商品数量",
            type: "pie",
            radius: ["46%", "68%"],
            center: ["50%", "45%"],
            avoidLabelOverlap: true,
            itemStyle: { borderColor: "#fffdf9", borderWidth: 2 },
            label: { show: true, formatter: "{b}\n{c}", color: "#6f665c", fontSize: 12, lineHeight: 17 },
            labelLine: { length: 10, length2: 8 },
            data: shen_pieData
          }
        ]
      },
      true
    );

    console.log("[家居好物][仪表盘] 分类饼图数据", shen_pieData);
  }

  /* ---------------- 折线图：近 7 天 AI 咨询量 ---------------- */
  function shen_renderChatChart(shen_chatTrend) {
    var shen_dom = document.getElementById("shen_chart_chat");
    var shen_sub = document.getElementById("shen_chart_chat_sub");
    var shen_list = Array.isArray(shen_chatTrend) ? shen_chatTrend : [];
    if (!shen_dom) return;

    if (typeof window.echarts === "undefined") {
      shen_showError("ECharts 资源未加载，无法绘制趋势图表");
      return;
    }

    var shen_dates = [];
    var shen_counts = [];
    var shen_sum = 0;
    for (var shen_i = 0; shen_i < shen_list.length; shen_i++) {
      shen_dates.push(shen_list[shen_i].shen_date || "");
      var shen_count = shen_toNumber(shen_list[shen_i].shen_count);
      shen_counts.push(shen_count);
      shen_sum += shen_count;
    }

    if (shen_sub) shen_sub.textContent = "近 7 天共 " + shen_sum + " 次";

    shen_chatChart = shen_chatChart || window.echarts.init(shen_dom);
    shen_chatChart.setOption(
      {
        grid: { left: 12, right: 20, top: 28, bottom: 12, containLabel: true },
        tooltip: {
          trigger: "axis",
          formatter: function (shen_params) {
            var shen_item = shen_params && shen_params[0];
            if (!shen_item) return "";
            return shen_item.name + "：<strong>" + shen_item.value + "</strong> 次咨询";
          }
        },
        xAxis: {
          type: "category",
          boundaryGap: false,
          data: shen_dates,
          axisLine: { lineStyle: { color: "rgba(80, 68, 55, 0.22)" } },
          axisTick: { show: false },
          axisLabel: { color: "#9a9086", fontSize: 12 }
        },
        yAxis: {
          type: "value",
          minInterval: 1,
          splitLine: { lineStyle: { color: "rgba(80, 68, 55, 0.10)" } },
          axisLabel: { color: "#9a9086", fontSize: 12 }
        },
        series: [
          {
            name: "AI 咨询量",
            type: "line",
            smooth: true,
            symbol: "circle",
            symbolSize: 7,
            data: shen_counts,
            lineStyle: { width: 3, color: "#8a7158" },
            itemStyle: { color: "#8a7158", borderColor: "#fffdf9", borderWidth: 2 },
            areaStyle: {
              color: new window.echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: "rgba(138, 113, 88, 0.28)" },
                { offset: 1, color: "rgba(138, 113, 88, 0.02)" }
              ])
            }
          }
        ]
      },
      true
    );

    console.log("[家居好物][仪表盘] 咨询趋势折线图数据", shen_list);
  }

  /* ---------------- 拉取统计数据 ---------------- */
  function shen_loadDashboard() {
    window
      .shen_adminGet("/api/admin/stat/dashboard")
      .then(function (shen_res) {
        if (!shen_res) return;
        if (shen_res.code !== 0) {
          shen_showError((shen_res && shen_res.msg) || "统计数据获取失败");
          return;
        }
        var shen_data = shen_res.data || {};
        shen_renderStats(shen_data);
        shen_renderCategoryChart(shen_data.shen_categoryStat);
        shen_renderChatChart(shen_data.shen_chatTrend);
      })
      .catch(function (shen_err) {
        shen_showError("统计数据加载异常，请稍后刷新重试");
        console.error("[家居好物][仪表盘] 加载异常", shen_err);
      });
  }

  /* ---------------- 窗口缩放时重绘 ---------------- */
  function shen_resizeCharts() {
    if (shen_categoryChart) shen_categoryChart.resize();
    if (shen_chatChart) shen_chatChart.resize();
  }

  shen_loadDashboard();
  window.addEventListener("resize", shen_resizeCharts);
})(window, document);
