@echo off
chcp 65001 >nul
title [RIDEFLOW] HE THONG MAY CHU KHAO SAT NCKH
color 0A

echo =====================================================================
echo          RIDEFLOW - HE THONG MAY CHU KHAO SAT TRUC TUYEN
echo     (Tu dong giam sat - Tu dong khoi dong lai - Chong ngu may)
echo =====================================================================
echo.

cd /d "%~dp0"

:: 1. Tat che do ngu / ngu dong cua Windows (ca khi dung pin & cam sac)
powercfg /change standby-timeout-ac 0 >nul 2>&1
powercfg /change standby-timeout-dc 0 >nul 2>&1
powercfg /change hibernate-timeout-ac 0 >nul 2>&1
powercfg /change hibernate-timeout-dc 0 >nul 2>&1

:: 2. Khoi dong Watchdog chay ngam (tu dong quan ly Python Server + Ngrok)
echo [+] Dang kiem tra va khoi dong he thong Watchdog ngam...
start "" pythonw.exe watchdog.py
timeout /t 4 /nobreak >nul

:: 3. Kiem tra nhanh cong 5500 va Ngrok
netstat -ano | findstr :5500 | findstr LISTENING >nul
if %errorlevel% equ 0 (
    echo [OK] May chu Python Server dang chay on dinh tren Port 5500.
) else (
    echo [..] May chu dang khoi dong, vui long doi vai giay...
)

tasklist | findstr /i "ngrok.exe" >nul
if %errorlevel% equ 0 (
    echo [OK] Ngrok Tunnel dang chay ngam va giu ket noi.
) else (
    echo [..] Ngrok dang ket noi...
)

echo.
echo =====================================================================
echo  DUONG LINK GUI CHO NGUOI THAM GIA KHAO SAT:
echo  ^>^>^> https://carnivore-gimmick-unusable.ngrok-free.dev ^<^<^<
echo.
echo  TRANG QUAN TRI THEO DOI TRUC TIEP:
echo  ^>^>^> http://localhost:5500/audit.html ^<^<^<
echo.
echo  FILE DU LIEU EXCEL TU DONG LUU TAI:
echo  ^>^>^> %~dp0survey_data\survey_summary.csv ^<^<^<
echo =====================================================================
echo.
echo [Luu y quan trong]:
echo - He thong Watchdog dang chay ngam, tu dong khoi phuc neu Ngrok/Server rot.
echo - Neu lo tay dong cua so nay, web VAN CHAY BINH THUONG.
echo - Chi can giu may tinh KHONG GAP MAN HINH (sleep) va co ket noi mang.
echo - Nhat ky hoat dong luu tai: survey_data\watchdog.log
echo.
pause
