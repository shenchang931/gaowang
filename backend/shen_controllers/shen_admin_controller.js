/**
 * 姓名：沈畅 | 学号：24001010931 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 后台管理控制器：商品 / 分类 / 用户 管理与仪表盘统计
 * 所有接口均由 shen_adminAuth 中间件保护
 */
const { shen_pool } = require("../shen_config/shen_mysql");
const { shen_formatGoods, shen_formatDateTime, shen_parsePage } = require("../shen_utils/shen_format");
const { shen_md5 } = require("./shen_user_controller");

const SHEN_EMAIL_REG = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const SHEN_GOODS_SELECT =
  "SELECT g.*, c.shen_name AS shen_category_name " +
  "FROM shen_goods g LEFT JOIN shen_category c ON g.shen_category_id = c.shen_id";

/* ============================== 商品管理 ============================== */

/**
 * 后台商品分页列表
 * GET /api/admin/goods/list?page=1&size=8&kw=收纳
 */
async function shen_adminGoodsList(shen_req, shen_res) {
  try {
    const shen_pageInfo = shen_parsePage(shen_req.query);
    const shen_kw = String(shen_req.query.kw || "").trim();
    const shen_where = [];
    const shen_params = [];

    if (shen_kw) {
      const shen_like = "%" + shen_kw + "%";
      shen_where.push("(g.shen_title LIKE ? OR g.shen_tags LIKE ? OR g.shen_description LIKE ?)");
      shen_params.push(shen_like, shen_like, shen_like);
    }

    const shen_whereSql = shen_where.length ? " WHERE " + shen_where.join(" AND ") : "";

    const [shen_countRows] = await shen_pool.query(
      "SELECT COUNT(*) AS shen_total FROM shen_goods g" + shen_whereSql,
      shen_params
    );
    const [shen_rows] = await shen_pool.query(
      SHEN_GOODS_SELECT + shen_whereSql + " ORDER BY g.shen_id DESC LIMIT ? OFFSET ?",
      shen_params.concat([shen_pageInfo.size, shen_pageInfo.offset])
    );

    shen_res.json({
      code: 0,
      msg: "获取商品列表成功",
      data: {
        shen_total: Number(shen_countRows[0].shen_total) || 0,
        shen_page: shen_pageInfo.page,
        shen_size: shen_pageInfo.size,
        shen_list: shen_rows.map(shen_formatGoods)
      }
    });
  } catch (shen_err) {
    console.error("[素物家居][管理-商品] 列表查询失败：", shen_err.message);
    shen_res.json({ code: 500, msg: "服务器内部错误", data: null });
  }
}

/**
 * 新增商品
 * POST /api/admin/goods/add
 * 请求体：{ shen_title, shen_cover, shen_price, shen_description, shen_category_id, shen_tags, shen_material, shen_stock }
 */
async function shen_adminGoodsAdd(shen_req, shen_res) {
  try {
    const shen_body = shen_req.body || {};
    const shen_title = String(shen_body.shen_title || "").trim();
    const shen_price = parseFloat(shen_body.shen_price);
    const shen_categoryId = parseInt(shen_body.shen_category_id, 10);

    if (!shen_title) {
      return shen_res.json({ code: 400, msg: "商品标题不能为空", data: null });
    }
    if (!Number.isFinite(shen_price) || shen_price < 0) {
      return shen_res.json({ code: 400, msg: "商品价格格式错误", data: null });
    }
    if (!Number.isFinite(shen_categoryId) || shen_categoryId < 1) {
      return shen_res.json({ code: 400, msg: "请选择商品分类", data: null });
    }

    const [shen_categoryRows] = await shen_pool.query("SELECT shen_id FROM shen_category WHERE shen_id = ? LIMIT 1", [
      shen_categoryId
    ]);
    if (!shen_categoryRows.length) {
      return shen_res.json({ code: 400, msg: "商品分类不存在", data: null });
    }

    const shen_stock = parseInt(shen_body.shen_stock, 10);
    const [shen_result] = await shen_pool.query(
      "INSERT INTO shen_goods (shen_title, shen_cover, shen_price, shen_description, shen_category_id, shen_tags, shen_material, shen_stock) " +
        "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      [
        shen_title,
        String(shen_body.shen_cover || "").trim(),
        shen_price,
        String(shen_body.shen_description || "").trim(),
        shen_categoryId,
        String(shen_body.shen_tags || "").trim(),
        String(shen_body.shen_material || "").trim(),
        Number.isFinite(shen_stock) && shen_stock >= 0 ? shen_stock : 0
      ]
    );

    shen_res.json({ code: 0, msg: "新增商品成功", data: { shen_id: Number(shen_result.insertId) } });
  } catch (shen_err) {
    console.error("[素物家居][管理-商品] 新增失败：", shen_err.message);
    shen_res.json({ code: 500, msg: "服务器内部错误", data: null });
  }
}

/**
 * 修改商品（仅更新请求体中出现的字段）
 * PUT /api/admin/goods/:id
 */
async function shen_adminGoodsUpdate(shen_req, shen_res) {
  try {
    const shen_id = parseInt(shen_req.params.id, 10);
    if (!Number.isFinite(shen_id) || shen_id < 1) {
      return shen_res.json({ code: 400, msg: "商品参数错误", data: null });
    }

    const [shen_exists] = await shen_pool.query("SELECT shen_id FROM shen_goods WHERE shen_id = ? LIMIT 1", [shen_id]);
    if (!shen_exists.length) {
      return shen_res.json({ code: 1, msg: "商品不存在", data: null });
    }

    const shen_body = shen_req.body || {};
    const shen_fields = [];
    const shen_values = [];

    if (Object.prototype.hasOwnProperty.call(shen_body, "shen_title")) {
      const shen_title = String(shen_body.shen_title || "").trim();
      if (!shen_title) return shen_res.json({ code: 400, msg: "商品标题不能为空", data: null });
      shen_fields.push("shen_title = ?");
      shen_values.push(shen_title);
    }

    if (Object.prototype.hasOwnProperty.call(shen_body, "shen_cover")) {
      shen_fields.push("shen_cover = ?");
      shen_values.push(String(shen_body.shen_cover || "").trim());
    }

    if (Object.prototype.hasOwnProperty.call(shen_body, "shen_price")) {
      const shen_price = parseFloat(shen_body.shen_price);
      if (!Number.isFinite(shen_price) || shen_price < 0) {
        return shen_res.json({ code: 400, msg: "商品价格格式错误", data: null });
      }
      shen_fields.push("shen_price = ?");
      shen_values.push(shen_price);
    }

    if (Object.prototype.hasOwnProperty.call(shen_body, "shen_description")) {
      shen_fields.push("shen_description = ?");
      shen_values.push(String(shen_body.shen_description || "").trim());
    }

    if (Object.prototype.hasOwnProperty.call(shen_body, "shen_category_id")) {
      const shen_categoryId = parseInt(shen_body.shen_category_id, 10);
      if (!Number.isFinite(shen_categoryId) || shen_categoryId < 1) {
        return shen_res.json({ code: 400, msg: "商品分类参数错误", data: null });
      }
      const [shen_categoryRows] = await shen_pool.query(
        "SELECT shen_id FROM shen_category WHERE shen_id = ? LIMIT 1",
        [shen_categoryId]
      );
      if (!shen_categoryRows.length) {
        return shen_res.json({ code: 400, msg: "商品分类不存在", data: null });
      }
      shen_fields.push("shen_category_id = ?");
      shen_values.push(shen_categoryId);
    }

    if (Object.prototype.hasOwnProperty.call(shen_body, "shen_tags")) {
      shen_fields.push("shen_tags = ?");
      shen_values.push(String(shen_body.shen_tags || "").trim());
    }

    if (Object.prototype.hasOwnProperty.call(shen_body, "shen_material")) {
      shen_fields.push("shen_material = ?");
      shen_values.push(String(shen_body.shen_material || "").trim());
    }

    if (Object.prototype.hasOwnProperty.call(shen_body, "shen_stock")) {
      const shen_stock = parseInt(shen_body.shen_stock, 10);
      if (!Number.isFinite(shen_stock) || shen_stock < 0) {
        return shen_res.json({ code: 400, msg: "库存必须为非负整数", data: null });
      }
      shen_fields.push("shen_stock = ?");
      shen_values.push(shen_stock);
    }

    if (!shen_fields.length) {
      return shen_res.json({ code: 400, msg: "没有需要修改的字段", data: null });
    }

    shen_values.push(shen_id);
    await shen_pool.query("UPDATE shen_goods SET " + shen_fields.join(", ") + " WHERE shen_id = ?", shen_values);

    shen_res.json({ code: 0, msg: "修改商品成功", data: { shen_id: shen_id } });
  } catch (shen_err) {
    console.error("[素物家居][管理-商品] 修改失败：", shen_err.message);
    shen_res.json({ code: 500, msg: "服务器内部错误", data: null });
  }
}

/**
 * 删除商品
 * DELETE /api/admin/goods/:id
 */
async function shen_adminGoodsDelete(shen_req, shen_res) {
  try {
    const shen_id = parseInt(shen_req.params.id, 10);
    if (!Number.isFinite(shen_id) || shen_id < 1) {
      return shen_res.json({ code: 400, msg: "商品参数错误", data: null });
    }

    const [shen_result] = await shen_pool.query("DELETE FROM shen_goods WHERE shen_id = ?", [shen_id]);
    if (!shen_result.affectedRows) {
      return shen_res.json({ code: 1, msg: "商品不存在", data: null });
    }

    shen_res.json({ code: 0, msg: "删除商品成功", data: { shen_id: shen_id } });
  } catch (shen_err) {
    console.error("[素物家居][管理-商品] 删除失败：", shen_err.message);
    shen_res.json({ code: 500, msg: "服务器内部错误", data: null });
  }
}

/* ============================== 分类管理 ============================== */

/**
 * 后台分类分页列表
 * GET /api/admin/category/list?page=1&size=8&kw=收纳
 */
async function shen_adminCategoryList(shen_req, shen_res) {
  try {
    const shen_pageInfo = shen_parsePage(shen_req.query);
    const shen_kw = String(shen_req.query.kw || "").trim();
    const shen_where = [];
    const shen_params = [];

    if (shen_kw) {
      shen_where.push("shen_name LIKE ?");
      shen_params.push("%" + shen_kw + "%");
    }

    const shen_whereSql = shen_where.length ? " WHERE " + shen_where.join(" AND ") : "";

    const [shen_countRows] = await shen_pool.query(
      "SELECT COUNT(*) AS shen_total FROM shen_category" + shen_whereSql,
      shen_params
    );
    const [shen_rows] = await shen_pool.query(
      "SELECT shen_id, shen_name, shen_sort FROM shen_category" +
        shen_whereSql +
        " ORDER BY shen_sort ASC, shen_id ASC LIMIT ? OFFSET ?",
      shen_params.concat([shen_pageInfo.size, shen_pageInfo.offset])
    );

    shen_res.json({
      code: 0,
      msg: "获取分类列表成功",
      data: {
        shen_total: Number(shen_countRows[0].shen_total) || 0,
        shen_page: shen_pageInfo.page,
        shen_size: shen_pageInfo.size,
        shen_list: shen_rows.map(function (shen_item) {
          return {
            shen_id: Number(shen_item.shen_id),
            shen_name: shen_item.shen_name,
            shen_sort: Number(shen_item.shen_sort) || 0
          };
        })
      }
    });
  } catch (shen_err) {
    console.error("[素物家居][管理-分类] 列表查询失败：", shen_err.message);
    shen_res.json({ code: 500, msg: "服务器内部错误", data: null });
  }
}

/**
 * 新增分类
 * POST /api/admin/category/add
 * 请求体：{ shen_name, shen_sort }
 */
async function shen_adminCategoryAdd(shen_req, shen_res) {
  try {
    const shen_body = shen_req.body || {};
    const shen_name = String(shen_body.shen_name || "").trim();
    const shen_sort = parseInt(shen_body.shen_sort, 10);

    if (!shen_name) {
      return shen_res.json({ code: 400, msg: "分类名称不能为空", data: null });
    }

    const [shen_existRows] = await shen_pool.query(
      "SELECT shen_id FROM shen_category WHERE shen_name = ? LIMIT 1",
      [shen_name]
    );
    if (shen_existRows.length) {
      return shen_res.json({ code: 1, msg: "分类名称已存在", data: null });
    }

    const [shen_result] = await shen_pool.query("INSERT INTO shen_category (shen_name, shen_sort) VALUES (?, ?)", [
      shen_name,
      Number.isFinite(shen_sort) ? shen_sort : 0
    ]);

    shen_res.json({ code: 0, msg: "新增分类成功", data: { shen_id: Number(shen_result.insertId) } });
  } catch (shen_err) {
    console.error("[素物家居][管理-分类] 新增失败：", shen_err.message);
    shen_res.json({ code: 500, msg: "服务器内部错误", data: null });
  }
}

/**
 * 修改分类
 * PUT /api/admin/category/:id
 */
async function shen_adminCategoryUpdate(shen_req, shen_res) {
  try {
    const shen_id = parseInt(shen_req.params.id, 10);
    if (!Number.isFinite(shen_id) || shen_id < 1) {
      return shen_res.json({ code: 400, msg: "分类参数错误", data: null });
    }

    const [shen_exists] = await shen_pool.query("SELECT shen_id FROM shen_category WHERE shen_id = ? LIMIT 1", [shen_id]);
    if (!shen_exists.length) {
      return shen_res.json({ code: 1, msg: "分类不存在", data: null });
    }

    const shen_body = shen_req.body || {};
    const shen_fields = [];
    const shen_values = [];

    if (Object.prototype.hasOwnProperty.call(shen_body, "shen_name")) {
      const shen_name = String(shen_body.shen_name || "").trim();
      if (!shen_name) return shen_res.json({ code: 400, msg: "分类名称不能为空", data: null });

      const [shen_dupRows] = await shen_pool.query(
        "SELECT shen_id FROM shen_category WHERE shen_name = ? AND shen_id <> ? LIMIT 1",
        [shen_name, shen_id]
      );
      if (shen_dupRows.length) {
        return shen_res.json({ code: 1, msg: "分类名称已存在", data: null });
      }
      shen_fields.push("shen_name = ?");
      shen_values.push(shen_name);
    }

    if (Object.prototype.hasOwnProperty.call(shen_body, "shen_sort")) {
      const shen_sort = parseInt(shen_body.shen_sort, 10);
      if (!Number.isFinite(shen_sort)) {
        return shen_res.json({ code: 400, msg: "排序值必须为整数", data: null });
      }
      shen_fields.push("shen_sort = ?");
      shen_values.push(shen_sort);
    }

    if (!shen_fields.length) {
      return shen_res.json({ code: 400, msg: "没有需要修改的字段", data: null });
    }

    shen_values.push(shen_id);
    await shen_pool.query("UPDATE shen_category SET " + shen_fields.join(", ") + " WHERE shen_id = ?", shen_values);

    shen_res.json({ code: 0, msg: "修改分类成功", data: { shen_id: shen_id } });
  } catch (shen_err) {
    console.error("[素物家居][管理-分类] 修改失败：", shen_err.message);
    shen_res.json({ code: 500, msg: "服务器内部错误", data: null });
  }
}

/**
 * 删除分类（分类下存在商品时禁止删除）
 * DELETE /api/admin/category/:id
 */
async function shen_adminCategoryDelete(shen_req, shen_res) {
  try {
    const shen_id = parseInt(shen_req.params.id, 10);
    if (!Number.isFinite(shen_id) || shen_id < 1) {
      return shen_res.json({ code: 400, msg: "分类参数错误", data: null });
    }

    const [shen_exists] = await shen_pool.query("SELECT shen_id FROM shen_category WHERE shen_id = ? LIMIT 1", [shen_id]);
    if (!shen_exists.length) {
      return shen_res.json({ code: 1, msg: "分类不存在", data: null });
    }

    const [shen_goodsRows] = await shen_pool.query(
      "SELECT COUNT(*) AS shen_count FROM shen_goods WHERE shen_category_id = ?",
      [shen_id]
    );
    if (Number(shen_goodsRows[0].shen_count) > 0) {
      return shen_res.json({ code: 1, msg: "该分类下存在商品，无法删除", data: null });
    }

    await shen_pool.query("DELETE FROM shen_category WHERE shen_id = ?", [shen_id]);
    shen_res.json({ code: 0, msg: "删除分类成功", data: { shen_id: shen_id } });
  } catch (shen_err) {
    console.error("[素物家居][管理-分类] 删除失败：", shen_err.message);
    shen_res.json({ code: 500, msg: "服务器内部错误", data: null });
  }
}

/* ============================== 用户管理 ============================== */

/**
 * 后台用户分页列表（不返回密码）
 * GET /api/admin/user/list?page=1&size=8&kw=admin
 */
async function shen_adminUserList(shen_req, shen_res) {
  try {
    const shen_pageInfo = shen_parsePage(shen_req.query);
    const shen_kw = String(shen_req.query.kw || "").trim();
    const shen_where = [];
    const shen_params = [];

    if (shen_kw) {
      const shen_like = "%" + shen_kw + "%";
      shen_where.push("(shen_username LIKE ? OR shen_email LIKE ?)");
      shen_params.push(shen_like, shen_like);
    }

    const shen_whereSql = shen_where.length ? " WHERE " + shen_where.join(" AND ") : "";

    const [shen_countRows] = await shen_pool.query(
      "SELECT COUNT(*) AS shen_total FROM shen_user" + shen_whereSql,
      shen_params
    );
    const [shen_rows] = await shen_pool.query(
      "SELECT shen_id, shen_username, shen_email, shen_role, shen_create_at FROM shen_user" +
        shen_whereSql +
        " ORDER BY shen_id ASC LIMIT ? OFFSET ?",
      shen_params.concat([shen_pageInfo.size, shen_pageInfo.offset])
    );

    shen_res.json({
      code: 0,
      msg: "获取用户列表成功",
      data: {
        shen_total: Number(shen_countRows[0].shen_total) || 0,
        shen_page: shen_pageInfo.page,
        shen_size: shen_pageInfo.size,
        shen_list: shen_rows.map(function (shen_item) {
          return {
            shen_id: Number(shen_item.shen_id),
            shen_username: shen_item.shen_username,
            shen_email: shen_item.shen_email || "",
            shen_role: shen_item.shen_role || "user",
            shen_create_at: shen_formatDateTime(shen_item.shen_create_at)
          };
        })
      }
    });
  } catch (shen_err) {
    console.error("[素物家居][管理-用户] 列表查询失败：", shen_err.message);
    shen_res.json({ code: 500, msg: "服务器内部错误", data: null });
  }
}

/**
 * 新增用户
 * POST /api/admin/user/add
 * 请求体：{ shen_username, shen_password, shen_email, shen_role }
 */
async function shen_adminUserAdd(shen_req, shen_res) {
  try {
    const shen_body = shen_req.body || {};
    const shen_username = String(shen_body.shen_username || "").trim();
    const shen_password = String(shen_body.shen_password || "");
    const shen_email = String(shen_body.shen_email || "").trim();
    const shen_role = String(shen_body.shen_role || "user").trim();

    if (!shen_username || !shen_password) {
      return shen_res.json({ code: 400, msg: "用户名和密码不能为空", data: null });
    }
    if (shen_email && !SHEN_EMAIL_REG.test(shen_email)) {
      return shen_res.json({ code: 400, msg: "邮箱格式不正确", data: null });
    }
    if (shen_role !== "admin" && shen_role !== "user") {
      return shen_res.json({ code: 400, msg: "角色只能为 admin 或 user", data: null });
    }

    const [shen_existRows] = await shen_pool.query(
      "SELECT shen_id FROM shen_user WHERE shen_username = ? LIMIT 1",
      [shen_username]
    );
    if (shen_existRows.length) {
      return shen_res.json({ code: 1, msg: "用户名已存在", data: null });
    }

    const [shen_result] = await shen_pool.query(
      "INSERT INTO shen_user (shen_username, shen_password, shen_email, shen_role) VALUES (?, ?, ?, ?)",
      [shen_username, shen_md5(shen_password), shen_email, shen_role]
    );

    shen_res.json({ code: 0, msg: "新增用户成功", data: { shen_id: Number(shen_result.insertId) } });
  } catch (shen_err) {
    if (shen_err && shen_err.code === "ER_DUP_ENTRY") {
      return shen_res.json({ code: 1, msg: "用户名已存在", data: null });
    }
    console.error("[素物家居][管理-用户] 新增失败：", shen_err.message);
    shen_res.json({ code: 500, msg: "服务器内部错误", data: null });
  }
}

/**
 * 修改用户
 * PUT /api/admin/user/:id
 * 密码非空时重新 md5；不允许降级 id=1 的超级管理员
 */
async function shen_adminUserUpdate(shen_req, shen_res) {
  try {
    const shen_id = parseInt(shen_req.params.id, 10);
    if (!Number.isFinite(shen_id) || shen_id < 1) {
      return shen_res.json({ code: 400, msg: "用户参数错误", data: null });
    }

    const [shen_exists] = await shen_pool.query("SELECT shen_id FROM shen_user WHERE shen_id = ? LIMIT 1", [shen_id]);
    if (!shen_exists.length) {
      return shen_res.json({ code: 1, msg: "用户不存在", data: null });
    }

    const shen_body = shen_req.body || {};
    const shen_fields = [];
    const shen_values = [];

    if (Object.prototype.hasOwnProperty.call(shen_body, "shen_username")) {
      const shen_username = String(shen_body.shen_username || "").trim();
      if (!shen_username) return shen_res.json({ code: 400, msg: "用户名不能为空", data: null });

      const [shen_dupRows] = await shen_pool.query(
        "SELECT shen_id FROM shen_user WHERE shen_username = ? AND shen_id <> ? LIMIT 1",
        [shen_username, shen_id]
      );
      if (shen_dupRows.length) {
        return shen_res.json({ code: 1, msg: "用户名已存在", data: null });
      }
      shen_fields.push("shen_username = ?");
      shen_values.push(shen_username);
    }

    if (Object.prototype.hasOwnProperty.call(shen_body, "shen_password")) {
      const shen_password = String(shen_body.shen_password || "");
      if (shen_password) {
        shen_fields.push("shen_password = ?");
        shen_values.push(shen_md5(shen_password));
      }
    }

    if (Object.prototype.hasOwnProperty.call(shen_body, "shen_email")) {
      const shen_email = String(shen_body.shen_email || "").trim();
      if (shen_email && !SHEN_EMAIL_REG.test(shen_email)) {
        return shen_res.json({ code: 400, msg: "邮箱格式不正确", data: null });
      }
      shen_fields.push("shen_email = ?");
      shen_values.push(shen_email);
    }

    if (Object.prototype.hasOwnProperty.call(shen_body, "shen_role")) {
      const shen_role = String(shen_body.shen_role || "").trim();
      if (shen_role !== "admin" && shen_role !== "user") {
        return shen_res.json({ code: 400, msg: "角色只能为 admin 或 user", data: null });
      }
      if (shen_id === 1 && shen_role !== "admin") {
        return shen_res.json({ code: 1, msg: "不允许降级超级管理员", data: null });
      }
      shen_fields.push("shen_role = ?");
      shen_values.push(shen_role);
    }

    if (!shen_fields.length) {
      return shen_res.json({ code: 400, msg: "没有需要修改的字段", data: null });
    }

    shen_values.push(shen_id);
    await shen_pool.query("UPDATE shen_user SET " + shen_fields.join(", ") + " WHERE shen_id = ?", shen_values);

    shen_res.json({ code: 0, msg: "修改用户成功", data: { shen_id: shen_id } });
  } catch (shen_err) {
    if (shen_err && shen_err.code === "ER_DUP_ENTRY") {
      return shen_res.json({ code: 1, msg: "用户名已存在", data: null });
    }
    console.error("[素物家居][管理-用户] 修改失败：", shen_err.message);
    shen_res.json({ code: 500, msg: "服务器内部错误", data: null });
  }
}

/**
 * 删除用户（禁止删除 id=1 的超级管理员）
 * DELETE /api/admin/user/:id
 */
async function shen_adminUserDelete(shen_req, shen_res) {
  try {
    const shen_id = parseInt(shen_req.params.id, 10);
    if (!Number.isFinite(shen_id) || shen_id < 1) {
      return shen_res.json({ code: 400, msg: "用户参数错误", data: null });
    }
    if (shen_id === 1) {
      return shen_res.json({ code: 1, msg: "不允许删除超级管理员", data: null });
    }

    const [shen_result] = await shen_pool.query("DELETE FROM shen_user WHERE shen_id = ?", [shen_id]);
    if (!shen_result.affectedRows) {
      return shen_res.json({ code: 1, msg: "用户不存在", data: null });
    }

    shen_res.json({ code: 0, msg: "删除用户成功", data: { shen_id: shen_id } });
  } catch (shen_err) {
    console.error("[素物家居][管理-用户] 删除失败：", shen_err.message);
    shen_res.json({ code: 500, msg: "服务器内部错误", data: null });
  }
}

/* ============================== 仪表盘统计 ============================== */

/**
 * 仪表盘统计
 * GET /api/admin/stat/dashboard
 */
async function shen_adminDashboard(shen_req, shen_res) {
  try {
    const [shen_goodsRows] = await shen_pool.query("SELECT COUNT(*) AS shen_count FROM shen_goods");
    const [shen_userRows] = await shen_pool.query("SELECT COUNT(*) AS shen_count FROM shen_user");
    const [shen_chatRows] = await shen_pool.query("SELECT COUNT(*) AS shen_count FROM shen_ai_chat");
    const [shen_categoryRows] = await shen_pool.query("SELECT COUNT(*) AS shen_count FROM shen_category");

    // 各分类商品数量
    const [shen_categoryStat] = await shen_pool.query(
      "SELECT c.shen_name AS shen_name, COUNT(g.shen_id) AS shen_value " +
        "FROM shen_category c LEFT JOIN shen_goods g ON g.shen_category_id = c.shen_id " +
        "GROUP BY c.shen_id, c.shen_name, c.shen_sort ORDER BY c.shen_sort ASC, c.shen_id ASC"
    );

    // 近 7 天 AI 对话数量
    const [shen_trendRows] = await shen_pool.query(
      "SELECT DATE_FORMAT(shen_create_at, '%m-%d') AS shen_date, COUNT(*) AS shen_count " +
        "FROM shen_ai_chat WHERE shen_create_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY) " +
        "GROUP BY shen_date"
    );

    const shen_trendMap = new Map();
    shen_trendRows.forEach(function (shen_row) {
      shen_trendMap.set(shen_row.shen_date, Number(shen_row.shen_count) || 0);
    });

    const shen_chatTrend = [];
    for (let shen_i = 6; shen_i >= 0; shen_i -= 1) {
      const shen_day = new Date();
      shen_day.setDate(shen_day.getDate() - shen_i);
      const shen_dateKey =
        String(shen_day.getMonth() + 1).padStart(2, "0") + "-" + String(shen_day.getDate()).padStart(2, "0");
      shen_chatTrend.push({ shen_date: shen_dateKey, shen_count: shen_trendMap.get(shen_dateKey) || 0 });
    }

    shen_res.json({
      code: 0,
      msg: "获取统计数据成功",
      data: {
        shen_goodsCount: Number(shen_goodsRows[0].shen_count) || 0,
        shen_userCount: Number(shen_userRows[0].shen_count) || 0,
        shen_chatCount: Number(shen_chatRows[0].shen_count) || 0,
        shen_categoryCount: Number(shen_categoryRows[0].shen_count) || 0,
        shen_categoryStat: shen_categoryStat.map(function (shen_item) {
          return { shen_name: shen_item.shen_name, shen_value: Number(shen_item.shen_value) || 0 };
        }),
        shen_chatTrend: shen_chatTrend
      }
    });
  } catch (shen_err) {
    console.error("[素物家居][管理-统计] 查询失败：", shen_err.message);
    shen_res.json({ code: 500, msg: "服务器内部错误", data: null });
  }
}

module.exports = {
  shen_adminGoodsList,
  shen_adminGoodsAdd,
  shen_adminGoodsUpdate,
  shen_adminGoodsDelete,
  shen_adminCategoryList,
  shen_adminCategoryAdd,
  shen_adminCategoryUpdate,
  shen_adminCategoryDelete,
  shen_adminUserList,
  shen_adminUserAdd,
  shen_adminUserUpdate,
  shen_adminUserDelete,
  shen_adminDashboard
};
