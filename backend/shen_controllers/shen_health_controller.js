/**
 * 姓名：沈畅 | 学号：24001010931 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 基础接口控制器
 */
const { shen_supabase } = require("../shen_config/shen_supabase");

/**
 * 健康检查接口
 * GET /api/shen_health
 */
function shen_getHealth(shen_req, shen_res) {
  shen_res.json({
    code: 0,
    msg: "服务运行正常",
    data: {
      shen_projectName: "素物家居",
      shen_studentId: "24001010931",
      shen_owner: "沈畅",
      shen_port: Number(process.env.PORT) || 9931,
      shen_databaseConnected: Boolean(shen_supabase),
      shen_serverTime: new Date().toLocaleString("zh-CN", { timeZone: "Asia/Shanghai" })
    }
  });
}

module.exports = { shen_getHealth };
