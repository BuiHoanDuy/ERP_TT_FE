@echo off
setlocal

set HOSTS_FILE=%SystemRoot%\System32\drivers\etc\hosts

echo.>> %HOSTS_FILE%
echo 192.168.100.38 phf-dev.hiaivn.store>> %HOSTS_FILE%
echo 192.168.100.38 phf-minio.hiaivn.store>> %HOSTS_FILE%

echo ✅ Đã thêm vào file hosts.
pause
