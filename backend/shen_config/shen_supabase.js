/**
 * 姓名：沈畅 | 学号：24001010931 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * Supabase 客户端配置（凭据从 backend/.env 读取，不硬编码）
 */
const path = require("path");
const { createClient } = require("@supabase/supabase-js");

require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const shen_supabaseUrl = process.env.SUPABASE_URL || "";
const shen_supabaseAnonKey = process.env.SUPABASE_ANON_KEY || "";

let shen_supabase = null;

if (shen_supabaseUrl && shen_supabaseAnonKey) {
  shen_supabase = createClient(shen_supabaseUrl, shen_supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
  console.log("[素物家居][Supabase] 客户端初始化完成");
} else {
  console.warn("[素物家居][Supabase] 缺少 SUPABASE_URL / SUPABASE_ANON_KEY，数据库功能暂不可用");
}

module.exports = { shen_supabase };
