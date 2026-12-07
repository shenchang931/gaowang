/*
姓名：沈畅 | 学号：24001010931 | 时间：2026-12-07 | 大模型：Kimi-K3.1-Pro
家居好物 - 管理端分类管理脚本（shen_admin_category.js）
功能：分类分页列表、关键字搜索、新增 / 编辑弹窗校验、删除二次确认。
接口：GET /api/admin/category/list、POST /api/admin/category/add、PUT /api/admin/category/:id、DELETE /api/admin/category/:id
依赖：shen_common.js、shen_admin_common.js
*/
(function (window, document) {
  "use strict";

  var shen_user = window.shen_adminGuard();
  if (!shen_user) return;

  window.shen_adminInitLayout({ active: "category", title: "分类管理", user: shen_user });

  /* ---------------- 元素引用 ---------------- */
  var shen_tbody = document.getElementById("shen_category_tbody");
  var shen_pager = document.getElementById("shen_category_pager");
  var shen_kwInput = document.getElementById("shen_category_kw");
  var shen_searchBtn = document.getElementById("shen_category_search");
  var shen_resetBtn = document.getElementById("shen_category_reset");
  var shen_addBtn = document.getElementById("shen_category_add");

  var shen_dialog = document.getElementById("shen_category_dialog");
  var shen_dialogTitle = document.getElementById("shen_category_dialog_title");
  var shen_form = document.getElementById("shen_category_form");
  var shen_formError = document.getElementById("shen_category_form_error");
  var shen_nameInput = document.getElementById("shen_category_name");
  var shen_sortInput = document.getElementById("shen_category_sort");
  var shen_saveBtn = document.getElementById("shen_category_save");

  /* ---------------- 页面状态 ---------------- */
  var shen_state = {
    shen_page: 1,
    shen_size: 8,
    shen_kw: "",
    shen_total: 0,
    shen_list: [],
    shen_editId: 0
  };

  /* ---------------- 工具 ---------------- */
  function shen_esc(shen_value) {
    return window.shen_escapeHtml ? window.shen_escapeHtml(shen_value) : String(shen_value == null ? "" : shen_value);
  }

  function shen_showFormError(shen_msg) {
    console.error("[家居好物][分类管理] " + shen_msg);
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

  /* ---------------- 列表渲染 ---------------- */
  function shen_renderList() {
    if (!shen_tbody) return;

    if (!shen_state.shen_list.length) {
      shen_tbody.innerHTML =
        '<tr><td class="shen_admin__empty" colspan="4">暂无分类数据' +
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
        "<td>" +
        shen_esc(shen_row.shen_name) +
        "</td>" +
        "<td>" +
        shen_esc(shen_row.shen_sort) +
        "</td>" +
        '<td><div class="shen_admin__actions">' +
        '<button class="shen_admin__action" type="button" data-shen-category-edit="' +
        shen_esc(shen_row.shen_id) +
        '"><i class="ri-edit-line"></i>编辑</button>' +
        '<button class="shen_admin__action shen_admin__action--danger" type="button" data-shen-category-del="' +
        shen_esc(shen_row.shen_id) +
        '"><i class="ri-delete-bin-line"></i>删除</button>' +
        "</div></td>" +
        "</tr>";
    }
    shen_tbody.innerHTML = shen_html;
  }

  function shen_bindRowActions() {
    var shen_editBtns = shen_tbody ? shen_tbody.querySelectorAll("[data-shen-category-edit]") : [];
    for (var shen_i = 0; shen_i < shen_editBtns.length; shen_i++) {
      shen_editBtns[shen_i].addEventListener("click", function () {
        shen_openEdit(Number(this.getAttribute("data-shen-category-edit")));
      });
    }

    var shen_delBtns = shen_tbody ? shen_tbody.querySelectorAll("[data-shen-category-del]") : [];
    for (var shen_j = 0; shen_j < shen_delBtns.length; shen_j++) {
      shen_delBtns[shen_j].addEventListener("click", function () {
        shen_deleteCategory(Number(this.getAttribute("data-shen-category-del")));
      });
    }
  }

  function shen_findCategory(shen_id) {
    for (var shen_i = 0; shen_i < shen_state.shen_list.length; shen_i++) {
      if (Number(shen_state.shen_list[shen_i].shen_id) === Number(shen_id)) return shen_state.shen_list[shen_i];
    }
    return null;
  }

  /* ---------------- 拉取列表 ---------------- */
  function shen_loadList() {
    var shen_url =
      "/api/admin/category/list?page=" +
      shen_state.shen_page +
      "&size=" +
      shen_state.shen_size +
      "&kw=" +
      encodeURIComponent(shen_state.shen_kw);

    if (shen_tbody) {
      shen_tbody.innerHTML = '<tr><td class="shen_admin__empty" colspan="4">正在加载分类…</td></tr>';
    }

    window
      .shen_adminGet(shen_url)
      .then(function (shen_res) {
        if (!shen_res) return;
        if (shen_res.code !== 0) {
          window.shen_adminToastError((shen_res && shen_res.msg) || "分类列表加载失败");
          if (shen_tbody) {
            shen_tbody.innerHTML = '<tr><td class="shen_admin__empty" colspan="4">分类列表加载失败，请稍后重试</td></tr>';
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
        console.error("[家居好物][分类管理] 列表请求异常", shen_err);
        window.shen_adminToastError("网络异常，分类列表加载失败");
      });
  }

  /* ---------------- 弹窗：新增 / 编辑 ---------------- */
  function shen_openAdd() {
    shen_state.shen_editId = 0;
    shen_hideFormError();
    if (shen_dialogTitle) shen_dialogTitle.textContent = "新增分类";
    if (shen_form) shen_form.reset();
    if (shen_nameInput) shen_nameInput.value = "";
    if (shen_sortInput) shen_sortInput.value = "0";
    window.shen_adminOpenDialog(shen_dialog);
  }

  function shen_openEdit(shen_id) {
    var shen_row = shen_findCategory(shen_id);
    if (!shen_row) {
      window.shen_adminToastError("未找到该分类，请刷新列表");
      return;
    }

    shen_state.shen_editId = Number(shen_row.shen_id);
    shen_hideFormError();
    if (shen_dialogTitle) shen_dialogTitle.textContent = "编辑分类 #" + shen_row.shen_id;
    if (shen_nameInput) shen_nameInput.value = shen_row.shen_name || "";
    if (shen_sortInput) shen_sortInput.value = shen_row.shen_sort;
    window.shen_adminOpenDialog(shen_dialog);
  }

  function shen_closeDialog() {
    window.shen_adminCloseDialog(shen_dialog);
  }

  /* ---------------- 保存 ---------------- */
  function shen_handleSubmit(shen_event) {
    shen_event.preventDefault();
    shen_hideFormError();

    var shen_name = shen_nameInput ? shen_nameInput.value.trim() : "";
    var shen_sortRaw = shen_sortInput ? shen_sortInput.value.trim() : "";

    if (!shen_name) {
      shen_showFormError("请填写分类名称");
      if (shen_nameInput) shen_nameInput.focus();
      return;
    }
    if (shen_name.length > 30) {
      shen_showFormError("分类名称不能超过 30 个字符");
      return;
    }
    if (shen_sortRaw !== "" && (!isFinite(Number(shen_sortRaw)) || Number(shen_sortRaw) % 1 !== 0)) {
      shen_showFormError("排序值必须为整数");
      if (shen_sortInput) shen_sortInput.focus();
      return;
    }

    var shen_body = {
      shen_name: shen_name,
      shen_sort: shen_sortRaw === "" ? 0 : Number(shen_sortRaw)
    };

    shen_setSaving(true);
    var shen_isEdit = shen_state.shen_editId > 0;
    var shen_request = shen_isEdit
      ? window.shen_adminPut("/api/admin/category/" + shen_state.shen_editId, shen_body)
      : window.shen_adminPost("/api/admin/category/add", shen_body);

    shen_request
      .then(function (shen_res) {
        if (!shen_res) return;
        if (shen_res.code !== 0) {
          shen_showFormError((shen_res && shen_res.msg) || "保存失败，请稍后再试");
          window.shen_adminToastError((shen_res && shen_res.msg) || "保存失败");
          return;
        }

        window.shen_showToast(shen_isEdit ? "分类修改成功" : "分类新增成功");
        shen_closeDialog();
        if (!shen_isEdit) shen_state.shen_page = 1;
        shen_loadList();
      })
      .catch(function (shen_err) {
        console.error("[家居好物][分类管理] 保存异常", shen_err);
        shen_showFormError("网络异常，保存失败");
      })
      .then(function () {
        shen_setSaving(false);
      });
  }

  /* ---------------- 删除 ---------------- */
  function shen_deleteCategory(shen_id) {
    var shen_row = shen_findCategory(shen_id);
    if (!shen_row) return;

    var shen_confirmText =
      "确定删除分类「" + (shen_row.shen_name || "#" + shen_id) + "」吗？分类下存在商品时将无法删除。";
    if (!window.confirm(shen_confirmText)) {
      console.log("[家居好物][分类管理] 取消删除分类 #" + shen_id);
      return;
    }

    window
      .shen_adminDelete("/api/admin/category/" + shen_id)
      .then(function (shen_res) {
        if (!shen_res) return;
        if (shen_res.code !== 0) {
          window.shen_adminToastError((shen_res && shen_res.msg) || "删除失败");
          return;
        }
        window.shen_showToast("分类删除成功");
        if (shen_state.shen_list.length === 1 && shen_state.shen_page > 1) {
          shen_state.shen_page -= 1;
        }
        shen_loadList();
      })
      .catch(function (shen_err) {
        console.error("[家居好物][分类管理] 删除异常", shen_err);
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

    var shen_closeBtns = shen_dialog ? shen_dialog.querySelectorAll("[data-shen-close]") : [];
    for (var shen_i = 0; shen_i < shen_closeBtns.length; shen_i++) {
      shen_closeBtns[shen_i].addEventListener("click", shen_closeDialog);
    }
  }

  shen_bindEvents();
  shen_loadList();
  console.log("[家居好物][分类管理] 页面初始化完成");
})(window, document);
