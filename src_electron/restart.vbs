Set shell = CreateObject("WScript.Shell")

' 2초 대기
WScript.Sleep 2000

' SpaceBitAgent 실행 (창 숨김)
shell.Run "schtasks /run /tn ""SpaceBitAgent""", 0, False