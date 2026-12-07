/**
 * 姓名：沈畅 | 学号：24001010931 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 轻量 Token 工具：base64url(JSON) + "." + HMAC-SHA256 签名
 * 载荷结构：{ x: 用户id, u: 用户名, r: 角色, t: 签发时间戳 }
 * 有效期：7 天；密钥读取 process.env.JWT_SECRET（为空时使用固定默认值并告警）
 */
const crypto = require("crypto");

const shen_tokenSecret =
  (process.env.JWT_SECRET && String(process.env.JWT_SECRET).trim()) || "shen_suwu_default_jwt_secret_2026";

if (!process.env.JWT_SECRET || !String(process.env.JWT_SECRET).trim()) {
  console.warn("[素物家居][Token] 未配置 JWT_SECRET，已使用内置默认密钥（仅建议本地调试使用）");
}

// Token 有效期：7 天（毫秒）
const SHEN_TOKEN_EXPIRES = 7 * 24 * 60 * 60 * 1000;

/**
 * 对原始字符串做 HMAC-SHA256 签名，输出 base64url
 * @param {string} shen_text 待签名文本
 * @returns {string}
 */
function shen_hmac(shen_text) {
  return crypto.createHmac("sha256", shen_tokenSecret).update(shen_text, "utf8").digest("base64url");
}

/**
 * 根据用户信息签发 Token
 * @param {{ shen_id:number, shen_username:string, shen_role?:string }} shen_user 用户信息
 * @returns {string} token 字符串
 */
function shen_createToken(shen_user) {
  const shen_payload = {
    x: Number(shen_user.shen_id),
    u: String(shen_user.shen_username || ""),
    r: String(shen_user.shen_role || "user"),
    t: Date.now()
  };
  const shen_body = Buffer.from(JSON.stringify(shen_payload), "utf8").toString("base64url");
  return shen_body + "." + shen_hmac(shen_body);
}

/**
 * 校验 Token：签名正确且未过期才返回载荷，否则返回 null
 * @param {string} shen_token token 字符串
 * @returns {{ x:number, u:string, r:string, t:number } | null}
 */
function shen_verifyToken(shen_token) {
  if (!shen_token || typeof shen_token !== "string") return null;

  const shen_parts = shen_token.split(".");
  if (shen_parts.length !== 2 || !shen_parts[0] || !shen_parts[1]) return null;

  const shen_body = shen_parts[0];
  const shen_sign = shen_parts[1];
  const shen_expected = shen_hmac(shen_body);

  // 使用定长比较，避免时序攻击
  const shen_bufA = Buffer.from(shen_sign);
  const shen_bufB = Buffer.from(shen_expected);
  if (shen_bufA.length !== shen_bufB.length || !crypto.timingSafeEqual(shen_bufA, shen_bufB)) return null;

  let shen_payload = null;
  try {
    shen_payload = JSON.parse(Buffer.from(shen_body, "base64url").toString("utf8"));
  } catch (shen_err) {
    return null;
  }

  if (!shen_payload || !shen_payload.x || !Number.isFinite(Number(shen_payload.t))) return null;
  if (Date.now() - Number(shen_payload.t) > SHEN_TOKEN_EXPIRES) return null;

  return shen_payload;
}

module.exports = { shen_createToken, shen_verifyToken, SHEN_TOKEN_EXPIRES };
