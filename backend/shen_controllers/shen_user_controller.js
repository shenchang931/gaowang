/**
 * 姓名：沈畅 | 学号：24001010931 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 用户控制器：注册 / 登录 / 获取当前登录用户信息
 */
const crypto = require("crypto");
const { shen_pool } = require("../shen_config/shen_mysql");
const { shen_createToken } = require("../shen_utils/shen_token");
const { shen_formatDateTime } = require("../shen_utils/shen_format");

// 邮箱格式校验
const SHEN_EMAIL_REG = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

/**
 * 计算密码 MD5
 * @param {string} shen_password 明文密码
 * @returns {string} 32 位小写 md5
 */
function shen_md5(shen_password) {
  return crypto.createHash("md5").update(String(shen_password), "utf8").digest("hex");
}

/**
 * 用户注册
 * POST /api/user/register
 * 请求体：{ shen_username, shen_password, shen_email }
 */
async function shen_register(shen_req, shen_res) {
  try {
    const shen_body = shen_req.body || {};
    const shen_username = String(shen_body.shen_username || "").trim();
    const shen_password = String(shen_body.shen_password || "");
    const shen_email = String(shen_body.shen_email || "").trim();

    if (!shen_username || !shen_password || !shen_email) {
      return shen_res.json({ code: 400, msg: "用户名、密码、邮箱不能为空", data: null });
    }
    if (shen_username.length < 2 || shen_username.length > 20) {
      return shen_res.json({ code: 400, msg: "用户名长度需为 2-20 个字符", data: null });
    }
    if (shen_password.length < 6) {
      return shen_res.json({ code: 400, msg: "密码长度不能少于 6 位", data: null });
    }
    if (!SHEN_EMAIL_REG.test(shen_email)) {
      return shen_res.json({ code: 400, msg: "邮箱格式不正确", data: null });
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
      [shen_username, shen_md5(shen_password), shen_email, "user"]
    );

    shen_res.json({
      code: 0,
      msg: "注册成功",
      data: { shen_id: Number(shen_result.insertId), shen_username: shen_username }
    });
  } catch (shen_err) {
    if (shen_err && shen_err.code === "ER_DUP_ENTRY") {
      return shen_res.json({ code: 1, msg: "用户名已存在", data: null });
    }
    console.error("[素物家居][用户] 注册失败：", shen_err.message);
    shen_res.json({ code: 500, msg: "服务器内部错误", data: null });
  }
}

/**
 * 用户登录
 * POST /api/user/login
 * 请求体：{ shen_username, shen_password }
 */
async function shen_login(shen_req, shen_res) {
  try {
    const shen_body = shen_req.body || {};
    const shen_username = String(shen_body.shen_username || "").trim();
    const shen_password = String(shen_body.shen_password || "");

    if (!shen_username || !shen_password) {
      return shen_res.json({ code: 400, msg: "用户名和密码不能为空", data: null });
    }

    const [shen_rows] = await shen_pool.query(
      "SELECT shen_id, shen_username, shen_password, shen_email, shen_role FROM shen_user WHERE shen_username = ? LIMIT 1",
      [shen_username]
    );

    if (!shen_rows.length || shen_rows[0].shen_password !== shen_md5(shen_password)) {
      return shen_res.json({ code: 1, msg: "用户名或密码错误", data: null });
    }

    const shen_user = shen_rows[0];
    const shen_token = shen_createToken({
      shen_id: shen_user.shen_id,
      shen_username: shen_user.shen_username,
      shen_role: shen_user.shen_role
    });

    shen_res.json({
      code: 0,
      msg: "登录成功",
      data: {
        shen_token: shen_token,
        shen_user: {
          shen_id: Number(shen_user.shen_id),
          shen_username: shen_user.shen_username,
          shen_email: shen_user.shen_email || "",
          shen_role: shen_user.shen_role || "user"
        }
      }
    });
  } catch (shen_err) {
    console.error("[素物家居][用户] 登录失败：", shen_err.message);
    shen_res.json({ code: 500, msg: "服务器内部错误", data: null });
  }
}

/**
 * 获取当前登录用户信息（不含密码）
 * GET /api/user/info  需携带 Token
 */
async function shen_getUserInfo(shen_req, shen_res) {
  try {
    const shen_userId = Number(shen_req.shen_user && shen_req.shen_user.x);
    const [shen_rows] = await shen_pool.query(
      "SELECT shen_id, shen_username, shen_email, shen_role, shen_create_at FROM shen_user WHERE shen_id = ? LIMIT 1",
      [shen_userId]
    );

    if (!shen_rows.length) {
      return shen_res.json({ code: 401, msg: "用户不存在，请重新登录", data: null });
    }

    const shen_user = shen_rows[0];
    shen_res.json({
      code: 0,
      msg: "获取用户信息成功",
      data: {
        shen_id: Number(shen_user.shen_id),
        shen_username: shen_user.shen_username,
        shen_email: shen_user.shen_email || "",
        shen_role: shen_user.shen_role || "user",
        shen_create_at: shen_formatDateTime(shen_user.shen_create_at)
      }
    });
  } catch (shen_err) {
    console.error("[素物家居][用户] 获取信息失败：", shen_err.message);
    shen_res.json({ code: 500, msg: "服务器内部错误", data: null });
  }
}

module.exports = { shen_register, shen_login, shen_getUserInfo, shen_md5 };
