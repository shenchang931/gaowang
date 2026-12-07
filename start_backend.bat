@echo off
REM �������򳩡�ѧ�ţ�24001010931��ʱ�䣺2026-11-30����ģ�ͣ�DeepSeek-V4.1-Flash
REM ���ã�һ����������ҾӺ�̨����Node.js + Express���˿� 9931��
title ����Ҿ� - ��̨���� 9931

cd /d "%~dp0backend"

if not exist package.json goto shen_no_package
if not exist node_modules call :shen_install

echo.
echo ==========================================
echo   ����Ҿ� ��̨����������
echo   ���ʵ�ַ http://localhost:9931/
echo   ������� http://localhost:9931/api/shen_health
echo ==========================================
echo.

node shen_server.js

echo.
echo �������˳�����������رմ��ڡ�
pause >nul
exit /b 0

:shen_install
echo δ��⵽����������ʹ�� cnpm ��װ...
call cnpm i
if errorlevel 1 call npm i
exit /b 0

:shen_no_package
echo δ�ҵ� backend\package.json��������ĿĿ¼��
pause
exit /b 1
