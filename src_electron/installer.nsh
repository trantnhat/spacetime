!include "MUI2.nsh"
!include nsDialogs.nsh
!include LogicLib.nsh
!include Sections.nsh

; 인터넷 요청을 위한 inetc.dll 포함
!addplugindir "Plugins"

Var /GLOBAL MANAGER_ID
Var /GLOBAL IP_ADDRESS
Var /GLOBAL FACTORY_NAME
Var /GLOBAL USER_ID
Var /GLOBAL USER_PW
Var /GLOBAL CREATE_DESKTOP_SHORTCUT
Var /GLOBAL CREATE_START_MENU_SHORTCUT

Page custom UserInputPage
Page custom LoginPage
Page custom ShortcutSelectionPage
Page instfiles

Function UserInputPage
  nsDialogs::Create 1018
  Pop $0
  ${If} $0 == error
    Abort
  ${EndIf}

  nsDialogs::CreateControl STATIC "관리번호:" 0x20000000 20u 20u 60u 12u ""
  nsDialogs::CreateControl EDIT "" 0x20010000 90u 20u 120u 14u ""
  Pop $MANAGER_ID

  nsDialogs::CreateControl STATIC "IP 주소:" 0x20000000 20u 50u 60u 12u ""
  nsDialogs::CreateControl EDIT "" 0x20010000 90u 50u 120u 14u ""
  Pop $IP_ADDRESS

  nsDialogs::CreateControl STATIC "공장명:" 0x20000000 20u 80u 60u 12u ""
  nsDialogs::CreateControl EDIT "" 0x20010000 90u 80u 120u 14u ""
  Pop $FACTORY_NAME

  nsDialogs::Show
FunctionEnd

Function LoginPage
  nsDialogs::Create 1018
  Pop $0
  ${If} $0 == error
    Abort
  ${EndIf}

  nsDialogs::CreateControl STATIC "ID:" 0x20000000 20u 20u 60u 12u ""
  nsDialogs::CreateControl EDIT "" 0x20010000 90u 20u 120u 14u ""
  Pop $USER_ID

  nsDialogs::CreateControl STATIC "비밀번호:" 0x20000000 20u 50u 60u 12u ""
  nsDialogs::CreateControl EDIT "" 0x20010000 90u 50u 120u 14u ES_PASSWORD
  Pop $USER_PW

  nsDialogs::CreateControl BUTTON "로그인" 0x30010000 90u 80u 120u 14u ""
  Pop $0
  nsDialogs::OnClick $0 LoginRequest

  nsDialogs::Show
FunctionEnd

Function LoginRequest
  ; 로그인 API 요청 URL
  StrCpy $0 "https://spacetime.org/api/auth/login"

  ; JSON 요청 데이터 (React에서 넘기는 account/password 형식과 동일)
  StrCpy $1 '{ "account": "$USER_ID", "password": "$USER_PW" }'

  ; `inetc.dll`을 이용한 HTTP POST 요청 (JSON)
  inetc::post /HEADER "Content-Type: application/json" /TIMEOUT 5000 "$0" "$1" "$PLUGINSDIR\login_response.txt"

  Pop $R0  ; HTTP 응답 코드 확인
  ${If} $R0 != "OK"
    MessageBox MB_OK "로그인 요청 실패! (Error: $R0)"
    Return
  ${EndIf}

  ; JSON 응답 데이터 확인
  FileOpen $R1 "$PLUGINSDIR\login_response.txt" r
  FileRead $R1 $R2
  FileClose $R1

  ; React의 응답 형식과 맞춰서 `"status": "success"`인지 확인
  StrCmp $R2 '{"status":"success"}' LoginSuccess LoginFail

  LoginSuccess:
    MessageBox MB_OK "로그인 성공!"
    Return

  LoginFail:
    MessageBox MB_OK "로그인 실패! 다시 시도하세요."
FunctionEnd

Function ShortcutSelectionPage
  nsDialogs::Create 1018
  Pop $0
  ${If} $0 == error
    Abort
  ${EndIf}

  nsDialogs::CreateControl STATIC "바탕화면 바로가기 생성:" 0x20000000 20u 20u 100u 12u ""
  nsDialogs::CreateControl BUTTON "✔" 0x10300001 130u 20u 30u 14u ""
  Pop $CREATE_DESKTOP_SHORTCUT

  nsDialogs::CreateControl STATIC "시작 메뉴 바로가기 생성:" 0x20000000 20u 50u 100u 12u ""
  nsDialogs::CreateControl BUTTON "✔" 0x10300001 130u 50u 30u 14u ""
  Pop $CREATE_START_MENU_SHORTCUT

  nsDialogs::Show
FunctionEnd

Function CreateShortcuts
  ${If} $CREATE_DESKTOP_SHORTCUT != 0
    CreateShortcut "$DESKTOP\ReactUtilApp.lnk" "$INSTDIR\ReactUtilApp.exe"
  ${EndIf}

  ${If} $CREATE_START_MENU_SHORTCUT != 0
    CreateShortcut "$SMPROGRAMS\ReactUtilApp.lnk" "$INSTDIR\ReactUtilApp.exe"
  ${EndIf}
FunctionEnd

Function .onInstSuccess
  Call CreateShortcuts

  FileOpen $0 "$INSTDIR\install_info.txt" w
  FileWrite $0 "관리번호: $MANAGER_ID$\r$\n"
  FileWrite $0 "IP 주소: $IP_ADDRESS$\r$\n"
  FileWrite $0 "공장명: $FACTORY_NAME$\r$\n"
  FileWrite $0 "User ID: $USER_ID$\r$\n"
  FileWrite $0 "설치 완료$\r$\n"
  FileClose $0

  MessageBox MB_OK "설치가 완료되었습니다! 감사합니다."
FunctionEnd