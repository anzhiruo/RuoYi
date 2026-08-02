@echo off
rem ============================================================
rem  rebuild-backend.bat — 仅重建并重启后端容器
rem
rem  用途：本地改了后端 Java 代码后，只重新构建/部署后端，
rem        不触碰 MySQL 数据卷（ruoyi_mysql-data），数据库数据保留。
rem
rem  安全说明：
rem   - 本脚本只执行: docker compose up -d --build backend
rem   - 数据库数据保存在命名卷 ruoyi_mysql-data 中，只要不删卷就不会重置。
rem   - 下列操作会【重置】数据库，请勿在常规验证时使用：
rem       docker compose down -v
rem       docker volume rm ruoyi_mysql-data
rem       docker system prune --volumes
rem ============================================================
chcp 65001 >nul
echo [1/1] docker compose up -d --build backend ...
docker compose up -d --build backend
if %errorlevel% neq 0 (
    echo.
    echo [FAILED] 构建或启动失败，请检查上方日志。
    exit /b 1
)
echo.
echo [OK] 后端已重建并重启，MySQL 数据卷未受影响。
echo      查看后端日志:  docker logs -f ruoyi-backend
echo      前端继续访问:  http://localhost:8000
exit /b 0
