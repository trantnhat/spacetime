@echo off
:: 관리자 권한 확인
net session >nul 2>&1 || (echo Need Administrator & pause & exit)

:: 자동 시간 동기화 활성화 (레지스트리 값 변경)
reg add "HKEY_LOCAL_MACHINE\SYSTEM\CurrentControlSet\Services\W32Time\Parameters" /v Type /t REG_SZ /d NTP /f

:: Windows Time 서비스 등록
sc config w32time start= demand

:: Windows Time 서비스 재시작
net stop w32time
net start w32time

:: 완료 메시지
echo Auto time setting is enabled
