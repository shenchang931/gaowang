/**
 * 姓名：沈畅 | 学号：24001010931 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 登录鉴权中间件：校验 Authorization 中的 Token，并限制管理员角色
 */
const { shen_verifyToken } = require("../shen_utils/shen_token");

/**
 * 通用登录校验：从 Authorization 头（支持 Bearer 前缀）解析 Token
 * 校验失败返回 code=401
 */
function shen_auth(shen_req, shen_res, shen_next) {
  const shen_header = shen_req.headers.authorization || shen_req.headers.Authorization || "";
  const shen_token = shen_header.startsWith("Bearer ") ? shen_header.slice(7).trim() : String(shen_header).trim();
  const shen_payload = shen_verifyToken(shen_token);

  if (!shen_payload) {
    return shen_res.json({ code: 401, msg: "未登录或登录已过期，请先登录", data: null });
  }

  // 挂载到请求对象，供后续控制器使用
  shen_req.shen_user = shen_payload;
  shen_next();
}

/**
 * 管理员校验：先校验登录，再校验角色为 admin
 * 非管理员返回 code=401
 */
function shen_adminAuth(shen_req, shen_res, shen_next) {
  shen_auth(shen_req, shen_res, function () {
    if (!shen_req.shen_user || shen_req.shen_user.r !== "admin") {
      return shen_res.json({ code: 401, msg: "无管理员权限", data: null });
    }
    shen_next();
  });
}

module.exports = { shen_auth, shen_adminAuth };
