@echo off
title Windows NTP Client Setup
echo =====================================
echo   Windows NTP Client Configuration
echo =====================================
echo.

:: 관리자 권한 확인
net session >nul 2>&1
if %errorLevel% neq 0 (
    echo [ERROR] 관리자 권한으로 실행해야 합니다.
    pause
    exit /b
)

:: 첫번째 인자를 NTP_SERVER로 사용
set NTP_SERVER=%1

if "%NTP_SERVER%"=="" (
    echo [ERROR] NTP_SERVER not provided
    pause
    exit /b
)

echo [확인] NTP 서버와 시간 차이 측정 중... (%NTP_SERVER%)

:: NTP 서버에 1회 요청하여 시간 오차(Offset) 추출
set "OFFSET=UNKNOWN"
for /f "tokens=2 delims=o:" %%A in ('w32tm /stripchart /computer:%NTP_SERVER% /samples:1 /dataonly 2^>nul') do (
    for /f "tokens=1 delims=s " %%B in ("%%A") do set "OFFSET=%%B"
)

:: 오차 측정 실패 시 처리
if "%OFFSET%"=="UNKNOWN" (
    echo [경고] NTP 서버에 연결할 수 없거나 응답이 없습니다.
    echo 설정을 계속 진행합니다...
    echo.
    goto PROCEED
)

:: 공백 제거 및 절대값(정수형) 비교를 위해 소수점 이하 제거
set "OFFSET=%OFFSET: =%"
for /f "tokens=1 delims=." %%A in ("%OFFSET%") do set "INT_OFFSET=%%A"

:: 음수 부호(-) 제거하여 절대값 만들기
set "ABS_OFFSET=%INT_OFFSET:-=%"

:: 오차가 5초 이내인 경우 (동기화 건너뛰기)
if %ABS_OFFSET% leq 5 (
    echo [안내] 현재 시스템 시간과 NTP 서버의 오차가 5초 이내입니다. (오차: %OFFSET%초)
    echo 동기화 작업이 필요하지 않아 프로그램을 종료합니다.
    echo.
    pause
    exit /b
)

echo [안내] NTP 서버와 %OFFSET%초의 시간 차이가 발견되었습니다. (5초 초과)
echo 설정을 진행합니다.
echo.

:PROCEED
:: 자동 시간 동기화 활성화 (레지스트리 값 변경)
reg add "HKEY_LOCAL_MACHINE\SYSTEM\CurrentControlSet\Services\W32Time\Parameters" /v Type /t REG_SZ /d NTP /f
reg add HKLM\SYSTEM\CurrentControlSet\Services\W32Time\Parameters /v NtpServer /t REG_SZ /d "%NTP_SERVER%,0x8" /f

echo 사용할 NTP 서버:
echo %NTP_SERVER%
echo.

echo [3/6] 시간 보정 허용 범위 확장...

reg add HKLM\SYSTEM\CurrentControlSet\Services\W32Time\Config /v MaxPosPhaseCorrection /t REG_DWORD /d 0xffffffff /f > nul
reg add HKLM\SYSTEM\CurrentControlSet\Services\W32Time\Config /v MaxNegPhaseCorrection /t REG_DWORD /d 0xffffffff /f > nul

echo 완료

echo [0/5] Windows Time 서비스 등록
sc config w32time start= demand

echo [1/5] 수동 NTP 서버 설정...
w32tm /config /manualpeerlist:"%NTP_SERVER%,0x8" /syncfromflags:manual /update

echo [2/5] Windows Time 서비스 재시작...
:: net stop w32time
net start w32time

echo [3/5] 즉시 시간 동기화 요청...
w32tm /resync /force

echo [4/5] 현재 상태 확인...
w32tm /query /status

echo.
echo [5/5] 피어 정보 확인...
w32tm /query /peers

echo.
echo =====================================
echo      NTP Client Setup Complete
echo =====================================
echo.
