/**
 * 姓名：沈畅 | 学号：24001010931 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 数据库连接测试控制器（MySQL）
 */
const mysql = require("mysql2/promise");

/**
 * 测试 MySQL 数据库连接
 * POST /api/shen_database_test
 * 请求体：{ "shen_user": "root", "shen_password": "123456" }
 */
async function shen_testDatabase(shen_req, shen_res) {
  const shen_user = (shen_req.body && shen_req.body.shen_user ? String(shen_req.body.shen_user) : "").trim();
  const shen_password = shen_req.body && shen_req.body.shen_password ? String(shen_req.body.shen_password) : "";

  if (!shen_user) {
    return shen_res.json({ code: 1, msg: "请输入用户名", data: null });
  }

  if (!shen_password) {
    return shen_res.json({ code: 1, msg: "请输入密码", data: null });
  }

  const shen_host = process.env.DB_HOST || "localhost";
  const shen_port = Number(process.env.DB_PORT) || 3306;

  let shen_connection = null;

  try {
    shen_connection = await mysql.createConnection({
      host: shen_host,
      port: shen_port,
      user: shen_user,
      password: shen_password,
      connectTimeout: 5000,
      // MySQL 8 默认使用 caching_sha2_password，本地测试允许获取公钥以完成认证
      allowPublicKeyRetrieval: true
    });

    const [shen_rows] = await shen_connection.query("SELECT VERSION() AS shen_version");
    const shen_version = shen_rows && shen_rows[0] ? shen_rows[0].shen_version : "";

    console.log("[素物家居][MySQL] 连接成功：", shen_user, shen_host, shen_port, shen_version);

    shen_res.json({
      code: 0,
      msg: "数据库连接成功",
      data: {
        shen_user: shen_user,
        shen_host: shen_host,
        shen_port: shen_port,
        shen_version: shen_version
      }
    });
  } catch (shen_err) {
    console.error("[素物家居][MySQL] 连接失败：", shen_err.code, shen_err.message);

    let shen_msg = "数据库连接失败：" + shen_err.message;

    if (shen_err.code === "ER_ACCESS_DENIED_ERROR") {
      shen_msg = "数据库连接失败：用户名或密码错误";
    } else if (shen_err.code === "ECONNREFUSED") {
      shen_msg = "数据库连接失败：无法连接 MySQL 服务，请确认服务已启动";
    } else if (shen_err.code === "ETIMEDOUT") {
      shen_msg = "数据库连接失败：连接超时，请检查主机地址";
    }

    shen_res.json({ code: 1, msg: shen_msg, data: { shen_errorCode: shen_err.code || "" } });
  } finally {
    if (shen_connection) {
      try {
        await shen_connection.end();
      } catch (shen_closeErr) {
        console.error("[素物家居][MySQL] 关闭连接失败：", shen_closeErr.message);
      }
    }
  }
}

module.exports = { shen_testDatabase };
