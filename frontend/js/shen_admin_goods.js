/*
姓名：沈畅 | 学号：24001010931 | 时间：2026-12-07 | 大模型：Kimi-K3.1-Pro
家居好物 - 管理端商品管理脚本（shen_admin_goods.js）
功能：商品分页列表、关键字搜索、新增 / 编辑弹窗校验、删除二次确认。
接口：GET /api/admin/goods/list、POST /api/admin/goods/add、PUT /api/admin/goods/:id、DELETE /api/admin/goods/:id
依赖：shen_common.js、shen_admin_common.js
*/
(function (window, document) {
  "use strict";

  var shen_user = window.shen_adminGuard();
  if (!shen_user) return;

  window.shen_adminInitLayout({ active: "goods", title: "商品管理", user: shen_user });

  /* ---------------- 元素引用 ---------------- */
  var shen_tbody = document.getElementById("shen_goods_tbody");
  var shen_pager = document.getElementById("shen_goods_pager");
  var shen_kwInput = document.getElementById("shen_goods_kw");
  var shen_searchBtn = document.getElementById("shen_goods_search");
  var shen_resetBtn = document.getElementById("shen_goods_reset");
  var shen_addBtn = document.getElementById("shen_goods_add");

  var shen_dialog = document.getElementById("shen_goods_dialog");
  var shen_dialogTitle = document.getElementById("shen_goods_dialog_title");
  var shen_form = document.getElementById("shen_goods_form");
  var shen_formError = document.getElementById("shen_goods_form_error");
  var shen_titleInput = document.getElementById("shen_goods_title");
  var shen_categorySelect = document.getElementById("shen_goods_category");
  var shen_coverSelect = document.getElementById("shen_goods_cover");
  var shen_coverPreview = document.getElementById("shen_goods_cover_preview");
  var shen_coverPath = document.getElementById("shen_goods_cover_path");
  var shen_priceInput = document.getElementById("shen_goods_price");
  var shen_stockInput = document.getElementById("shen_goods_stock");
  var shen_materialInput = document.getElementById("shen_goods_material");
  var shen_tagsInput = document.getElementById("shen_goods_tags");
  var shen_descInput = document.getElementById("shen_goods_description");
  var shen_saveBtn = document.getElementById("shen_goods_save");

  /* ---------------- 页面状态 ---------------- */
  var shen_state = {
    shen_page: 1,
    shen_size: 8,
    shen_kw: "",
    shen_total: 0,
    shen_list: [],
    shen_editId: 0,
    shen_categories: []
  };

  /* ---------------- 工具 ---------------- */
  function shen_esc(shen_value) {
    return window.shen_escapeHtml ? window.shen_escapeHtml(shen_value) : String(shen_value == null ? "" : shen_value);
  }

  function shen_price(shen_value) {
    return window.shen_formatPrice ? window.shen_formatPrice(shen_value) : "¥" + (Number(shen_value) || 0).toFixed(2);
  }

  function shen_pad2(shen_num) {
    return shen_num < 10 ? "0" + shen_num : String(shen_num);
  }

  // 24 个本地封面路径
  function shen_coverPathOf(shen_index) {
    return "./images/goods/shen_goods_" + shen_pad2(shen_index) + ".svg";
  }

  function shen_buildCoverOptions() {
    if (!shen_coverSelect) return;
    var shen_html = "";
    for (var shen_i = 1; shen_i <= 24; shen_i++) {
      var shen_path = shen_coverPathOf(shen_i);
      shen_html += '<option value="' + shen_path + '">封面 ' + shen_pad2(shen_i) + "</option>";
    }
    shen_coverSelect.innerHTML = shen_html;
  }

  function shen_updateCoverPreview() {
    if (!shen_coverSelect || !shen_coverPreview || !shen_coverPath) return;
    var shen_value = shen_coverSelect.value || shen_coverPathOf(1);
    shen_coverPreview.src = shen_value;
    shen_coverPath.textContent = shen_value;
  }

  function shen_showFormError(shen_msg) {
    console.error("[家居好物][商品管理] " + shen_msg);
    if (shen_formError) {
      shen_formError.textContent = shen_msg;
      shen_formError.classList.add("is-show");
    }
  }

  function shen_hideFormError() {
    if (shen_formError) {
      shen_formError.textContent = "";
      shen_formError.classList.remove("is-show");
    }
  }

  function shen_setSaving(shen_saving) {
    if (!shen_saveBtn) return;
    shen_saveBtn.disabled = shen_saving;
    shen_saveBtn.textContent = shen_saving ? "保存中…" : "保存";
  }

  /* ---------------- 分类下拉 ---------------- */
  function shen_loadCategories() {
    return window
      .shen_adminGet("/api/admin/category/list?page=1&size=50")
      .then(function (shen_res) {
        if (!shen_res) return;
        if (shen_res.code !== 0) {
          window.shen_adminToastError((shen_res && shen_res.msg) || "分类数据加载失败");
          return;
        }
        var shen_data = window.shen_adminReadList(shen_res.data, 50);
        shen_state.shen_categories = shen_data.shen_list || [];

        var shen_html = '<option value="">请选择分类</option>';
        for (var shen_i = 0; shen_i < shen_state.shen_categories.length; shen_i++) {
          var shen_item = shen_state.shen_categories[shen_i];
          shen_html +=
            '<option value="' +
            shen_item.shen_id +
            '">' +
            shen_esc(shen_item.shen_name) +
            "</option>";
        }
        if (shen_categorySelect) shen_categorySelect.innerHTML = shen_html;
        console.log("[家居好物][商品管理] 分类下拉加载完成", shen_state.shen_categories);
      })
      .catch(function (shen_err) {
        console.error("[家居好物][商品管理] 分类请求异常", shen_err);
      });
  }

  /* ---------------- 列表渲染 ---------------- */
  function shen_renderList() {
    if (!shen_tbody) return;

    if (!shen_state.shen_list.length) {
      shen_tbody.innerHTML =
        '<tr><td class="shen_admin__empty" colspan="10">暂无商品数据' +
        (shen_state.shen_kw ? "，换个关键字试试" : "") +
        "</td></tr>";
      return;
    }

    var shen_html = "";
    for (var shen_i = 0; shen_i < shen_state.shen_list.length; shen_i++) {
      var shen_row = shen_state.shen_list[shen_i];
      var shen_serial = (shen_state.shen_page - 1) * shen_state.shen_size + shen_i + 1;
      shen_html +=
        "<tr>" +
        '<td class="shen_admin__col-id">' +
        shen_serial +
        "</td>" +
        '<td><img class="shen_admin__thumb" src="' +
        shen_esc(shen_row.shen_cover || shen_coverPathOf(1)) +
        '" alt="' +
        shen_esc(shen_row.shen_title) +
        '"></td>' +
        '<td><span class="shen_admin__goods-title" title="' +
        shen_esc(shen_row.shen_title) +
        '">' +
        shen_esc(shen_row.shen_title) +
        "</span></td>" +
        "<td>" +
        shen_esc(shen_row.shen_category_name || "-") +
        "</td>" +
        '<td class="shen_admin__price">' +
        shen_price(shen_row.shen_price) +
        "</td>" +
        "<td>" +
        shen_esc(shen_row.shen_stock) +
        "</td>" +
        "<td>" +
        shen_esc(shen_row.shen_material || "-") +
        "</td>" +
        '<td><span class="shen_admin__tags" title="' +
        shen_esc(shen_row.shen_tags) +
        '">' +
        shen_esc(shen_row.shen_tags || "-") +
        "</span></td>" +
        "<td>" +
        shen_esc(shen_row.shen_create_at || "-") +
        "</td>" +
        '<td><div class="shen_admin__actions">' +
        '<button class="shen_admin__action" type="button" data-shen-goods-edit="' +
        shen_esc(shen_row.shen_id) +
        '"><i class="ri-edit-line"></i>编辑</button>' +
        '<button class="shen_admin__action shen_admin__action--danger" type="button" data-shen-goods-del="' +
        shen_esc(shen_row.shen_id) +
        '"><i class="ri-delete-bin-line"></i>删除</button>' +
        "</div></td>" +
        "</tr>";
    }
    shen_tbody.innerHTML = shen_html;
  }

  function shen_bindRowActions() {
    var shen_editBtns = shen_tbody ? shen_tbody.querySelectorAll("[data-shen-goods-edit]") : [];
    for (var shen_i = 0; shen_i < shen_editBtns.length; shen_i++) {
      shen_editBtns[shen_i].addEventListener("click", function () {
        shen_openEdit(Number(this.getAttribute("data-shen-goods-edit")));
      });
    }

    var shen_delBtns = shen_tbody ? shen_tbody.querySelectorAll("[data-shen-goods-del]") : [];
    for (var shen_j = 0; shen_j < shen_delBtns.length; shen_j++) {
      shen_delBtns[shen_j].addEventListener("click", function () {
        shen_deleteGoods(Number(this.getAttribute("data-shen-goods-del")));
      });
    }
  }

  function shen_findGoods(shen_id) {
    for (var shen_i = 0; shen_i < shen_state.shen_list.length; shen_i++) {
      if (Number(shen_state.shen_list[shen_i].shen_id) === Number(shen_id)) return shen_state.shen_list[shen_i];
    }
    return null;
  }

  /* ---------------- 拉取列表 ---------------- */
  function shen_loadList() {
    var shen_url =
      "/api/admin/goods/list?page=" +
      shen_state.shen_page +
      "&size=" +
      shen_state.shen_size +
      "&kw=" +
      encodeURIComponent(shen_state.shen_kw);

    if (shen_tbody) {
      shen_tbody.innerHTML = '<tr><td class="shen_admin__empty" colspan="10">正在加载商品…</td></tr>';
    }

    window
      .shen_adminGet(shen_url)
      .then(function (shen_res) {
        if (!shen_res) return;
        if (shen_res.code !== 0) {
          window.shen_adminToastError((shen_res && shen_res.msg) || "商品列表加载失败");
          if (shen_tbody) {
            shen_tbody.innerHTML = '<tr><td class="shen_admin__empty" colspan="10">商品列表加载失败，请稍后重试</td></tr>';
          }
          return;
        }

        var shen_data = window.shen_adminReadList(shen_res.data, shen_state.shen_size);
        shen_state.shen_total = shen_data.shen_total;
        shen_state.shen_page = shen_data.shen_page;
        shen_state.shen_list = shen_data.shen_list;

        shen_renderList();
        shen_bindRowActions();
        window.shen_adminRenderPager(shen_pager, {
          page: shen_state.shen_page,
          size: shen_state.shen_size,
          total: shen_state.shen_total,
          onChange: function (shen_targetPage) {
            shen_state.shen_page = shen_targetPage;
            shen_loadList();
          }
        });
      })
      .catch(function (shen_err) {
        console.error("[家居好物][商品管理] 列表请求异常", shen_err);
        window.shen_adminToastError("网络异常，商品列表加载失败");
      });
  }

  /* ---------------- 弹窗：新增 / 编辑 ---------------- */
  function shen_openAdd() {
    shen_state.shen_editId = 0;
    shen_hideFormError();

    if (shen_dialogTitle) shen_dialogTitle.textContent = "新增商品";
    if (shen_form) shen_form.reset();
    if (shen_titleInput) shen_titleInput.value = "";
    if (shen_categorySelect) shen_categorySelect.value = "";
    if (shen_coverSelect) shen_coverSelect.value = shen_coverPathOf(1);
    if (shen_priceInput) shen_priceInput.value = "";
    if (shen_stockInput) shen_stockInput.value = "";
    if (shen_materialInput) shen_materialInput.value = "";
    if (shen_tagsInput) shen_tagsInput.value = "";
    if (shen_descInput) shen_descInput.value = "";

    shen_updateCoverPreview();
    window.shen_adminOpenDialog(shen_dialog);
  }

  function shen_openEdit(shen_id) {
    var shen_row = shen_findGoods(shen_id);
    if (!shen_row) {
      window.shen_adminToastError("未找到该商品，请刷新列表");
      return;
    }

    shen_state.shen_editId = Number(shen_row.shen_id);
    shen_hideFormError();

    if (shen_dialogTitle) shen_dialogTitle.textContent = "编辑商品 #" + shen_row.shen_id;
    if (shen_titleInput) shen_titleInput.value = shen_row.shen_title || "";
    if (shen_categorySelect) shen_categorySelect.value = String(shen_row.shen_category_id || "");
    if (shen_priceInput) shen_priceInput.value = shen_row.shen_price;
    if (shen_stockInput) shen_stockInput.value = shen_row.shen_stock;
    if (shen_materialInput) shen_materialInput.value = shen_row.shen_material || "";
    if (shen_tagsInput) shen_tagsInput.value = shen_row.shen_tags || "";
    if (shen_descInput) shen_descInput.value = shen_row.shen_description || "";

    if (shen_coverSelect) {
      var shen_cover = shen_row.shen_cover || shen_coverPathOf(1);
      var shen_exists = false;
      for (var shen_i = 0; shen_i < shen_coverSelect.options.length; shen_i++) {
        if (shen_coverSelect.options[shen_i].value === shen_cover) {
          shen_exists = true;
          break;
        }
      }
      if (!shen_exists) {
        var shen_option = document.createElement("option");
        shen_option.value = shen_cover;
        shen_option.textContent = "当前封面：" + shen_cover;
        shen_coverSelect.appendChild(shen_option);
      }
      shen_coverSelect.value = shen_cover;
    }

    shen_updateCoverPreview();
    window.shen_adminOpenDialog(shen_dialog);
  }

  function shen_closeDialog() {
    window.shen_adminCloseDialog(shen_dialog);
  }

  /* ---------------- 保存 ---------------- */
  function shen_collectForm() {
    var shen_title = shen_titleInput ? shen_titleInput.value.trim() : "";
    var shen_categoryId = shen_categorySelect ? parseInt(shen_categorySelect.value, 10) : NaN;
    var shen_cover = shen_coverSelect ? shen_coverSelect.value : "";
    var shen_priceRaw = shen_priceInput ? shen_priceInput.value.trim() : "";
    var shen_stockRaw = shen_stockInput ? shen_stockInput.value.trim() : "";

    if (!shen_title) {
      shen_showFormError("请填写商品标题");
      if (shen_titleInput) shen_titleInput.focus();
      return null;
    }
    if (!isFinite(shen_categoryId) || shen_categoryId < 1) {
      shen_showFormError("请选择商品分类");
      if (shen_categorySelect) shen_categorySelect.focus();
      return null;
    }
    if (shen_priceRaw === "" || !isFinite(Number(shen_priceRaw)) || Number(shen_priceRaw) < 0) {
      shen_showFormError("请填写有效的商品价格（不小于 0）");
      if (shen_priceInput) shen_priceInput.focus();
      return null;
    }
    if (shen_stockRaw === "" || !isFinite(Number(shen_stockRaw)) || Number(shen_stockRaw) < 0 || Number(shen_stockRaw) % 1 !== 0) {
      shen_showFormError("库存必须为不小于 0 的整数");
      if (shen_stockInput) shen_stockInput.focus();
      return null;
    }
    if (!shen_cover) {
      shen_showFormError("请选择封面图");
      return null;
    }

    return {
      shen_title: shen_title,
      shen_cover: shen_cover,
      shen_price: Number(shen_priceRaw),
      shen_description: shen_descInput ? shen_descInput.value.trim() : "",
      shen_category_id: shen_categoryId,
      shen_tags: shen_tagsInput ? shen_tagsInput.value.trim() : "",
      shen_material: shen_materialInput ? shen_materialInput.value.trim() : "",
      shen_stock: Number(shen_stockRaw)
    };
  }

  function shen_handleSubmit(shen_event) {
    shen_event.preventDefault();
    shen_hideFormError();

    var shen_body = shen_collectForm();
    if (!shen_body) return;

    shen_setSaving(true);
    var shen_isEdit = shen_state.shen_editId > 0;
    var shen_request = shen_isEdit
      ? window.shen_adminPut("/api/admin/goods/" + shen_state.shen_editId, shen_body)
      : window.shen_adminPost("/api/admin/goods/add", shen_body);

    shen_request
      .then(function (shen_res) {
        if (!shen_res) return;
        if (shen_res.code !== 0) {
          shen_showFormError((shen_res && shen_res.msg) || "保存失败，请稍后再试");
          window.shen_adminToastError((shen_res && shen_res.msg) || "保存失败");
          return;
        }

        window.shen_showToast(shen_isEdit ? "商品修改成功" : "商品新增成功");
        shen_closeDialog();
        if (!shen_isEdit) shen_state.shen_page = 1;
        shen_loadList();
      })
      .catch(function (shen_err) {
        console.error("[家居好物][商品管理] 保存异常", shen_err);
        shen_showFormError("网络异常，保存失败");
      })
      .then(function () {
        shen_setSaving(false);
      });
  }

  /* ---------------- 删除 ---------------- */
  function shen_deleteGoods(shen_id) {
    var shen_row = shen_findGoods(shen_id);
    if (!shen_row) return;

    var shen_confirmText =
      "确定删除商品「" + (shen_row.shen_title || "#" + shen_id) + "」吗？删除后不可恢复。";
    if (!window.confirm(shen_confirmText)) {
      console.log("[家居好物][商品管理] 取消删除商品 #" + shen_id);
      return;
    }

    window
      .shen_adminDelete("/api/admin/goods/" + shen_id)
      .then(function (shen_res) {
        if (!shen_res) return;
        if (shen_res.code !== 0) {
          window.shen_adminToastError((shen_res && shen_res.msg) || "删除失败");
          return;
        }
        window.shen_showToast("商品删除成功");
        if (shen_state.shen_list.length === 1 && shen_state.shen_page > 1) {
          shen_state.shen_page -= 1;
        }
        shen_loadList();
      })
      .catch(function (shen_err) {
        console.error("[家居好物][商品管理] 删除异常", shen_err);
        window.shen_adminToastError("网络异常，删除失败");
      });
  }

  /* ---------------- 事件绑定与初始化 ---------------- */
  function shen_bindEvents() {
    if (shen_searchBtn) {
      shen_searchBtn.addEventListener("click", function () {
        shen_state.shen_kw = shen_kwInput ? shen_kwInput.value.trim() : "";
        shen_state.shen_page = 1;
        shen_loadList();
      });
    }

    if (shen_kwInput) {
      shen_kwInput.addEventListener("keydown", function (shen_event) {
        if (shen_event.key === "Enter") {
          shen_event.preventDefault();
          shen_state.shen_kw = shen_kwInput.value.trim();
          shen_state.shen_page = 1;
          shen_loadList();
        }
      });
    }

    if (shen_resetBtn) {
      shen_resetBtn.addEventListener("click", function () {
        if (shen_kwInput) shen_kwInput.value = "";
        shen_state.shen_kw = "";
        shen_state.shen_page = 1;
        shen_loadList();
      });
    }

    if (shen_addBtn) shen_addBtn.addEventListener("click", shen_openAdd);
    if (shen_form) shen_form.addEventListener("submit", shen_handleSubmit);
    if (shen_coverSelect) shen_coverSelect.addEventListener("change", shen_updateCoverPreview);

    var shen_closeBtns = shen_dialog ? shen_dialog.querySelectorAll("[data-shen-close]") : [];
    for (var shen_i = 0; shen_i < shen_closeBtns.length; shen_i++) {
      shen_closeBtns[shen_i].addEventListener("click", shen_closeDialog);
    }
  }

  shen_buildCoverOptions();
  shen_updateCoverPreview();
  shen_bindEvents();
  shen_loadCategories();
  shen_loadList();
  console.log("[家居好物][商品管理] 页面初始化完成");
})(window, document);
