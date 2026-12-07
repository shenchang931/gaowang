/**
 * 姓名：沈畅 | 学号：24001010931 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * MySQL 连接池配置（凭据从 backend/.env 读取，不硬编码）
 * 使用 mysql2/promise 的 createPool，供各 controller 复用
 */
const path = require("path");
const mysql = require("mysql2/promise");

require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const shen_dbConfig = {
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "shen_home_goods",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: "utf8mb4",
  decimalNumbers: true,
  // MySQL 8 默认 caching_sha2_password，本地开发允许获取公钥以完成认证
  allowPublicKeyRetrieval: true
};

const shen_pool = mysql.createPool(shen_dbConfig);

// 启动时打印连接池配置（不包含密码）
console.log(
  `[素物家居][MySQL] 连接池已创建：host=${shen_dbConfig.host} port=${shen_dbConfig.port} ` +
    `user=${shen_dbConfig.user} database=${shen_dbConfig.database} ` +
    `connectionLimit=${shen_dbConfig.connectionLimit} charset=${shen_dbConfig.charset}`
);

module.exports = { shen_pool };
