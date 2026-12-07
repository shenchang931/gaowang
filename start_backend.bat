@echo off
chcp 65001 >nul
REM 姓名：沈畅 | 学号：24001010931 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
REM 用途：一键启动家居好物后台（Node.js + Express，端口 9931）
title 家居好物 - 后台服务 9931

cd /d "%~dp0backend"

if not exist package.json goto shen_no_package
if not exist node_modules call :shen_install

echo.
echo ==========================================
echo   家居好物 后台服务启动中
echo   访问地址 http://localhost:9931/
echo   健康检查 http://localhost:9931/api/shen_health
echo ==========================================
echo.

node shen_server.js

echo.
echo 服务已退出，按任意键关闭窗口。
pause >nul
exit /b 0

:shen_install
echo 未检测到依赖，正在使用 cnpm 安装...
call cnpm i
if errorlevel 1 call npm i
exit /b 0

:shen_no_package
echo 未找到 backend\package.json，请在项目根目录运行。
pause
exit /b 1
