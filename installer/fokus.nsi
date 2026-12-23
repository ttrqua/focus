; Установщик «Фокуса» для текущего пользователя (без прав администратора).
; STAGE и OUT задаются из scripts/build-windows.ps1
Unicode true
!include "MUI2.nsh"

Name "Фокус"
OutFile "${OUT}"
InstallDir "$LOCALAPPDATA\Programs\Fokus"
RequestExecutionLevel user
SetCompressor /SOLID zlib

!define APPID "dev.fokus.todo"
!define UNKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\Fokus"
!define MUI_ICON "${ICON}"
!define MUI_FINISHPAGE_RUN "$INSTDIR\Fokus.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Запустить «Фокус»"

!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Russian"

Section "Install"
  ; закрыть запущенную копию, иначе файлы заняты
  nsExec::Exec 'taskkill /F /IM Fokus.exe'
  Sleep 500
  SetOutPath "$INSTDIR"
  File /r "${STAGE}\*.*"
  CreateShortcut "$DESKTOP\Фокус.lnk" "$INSTDIR\Fokus.exe"
  CreateShortcut "$SMPROGRAMS\Фокус.lnk" "$INSTDIR\Fokus.exe"
  WriteUninstaller "$INSTDIR\uninstall.exe"
  ; без регистрации идентификатора Windows может не показывать уведомления
  WriteRegStr HKCU "Software\Classes\AppUserModelId\${APPID}" "DisplayName" "Фокус"
  WriteRegStr HKCU "${UNKEY}" "DisplayName" "Фокус"
  WriteRegStr HKCU "${UNKEY}" "DisplayIcon" "$INSTDIR\Fokus.exe"
  WriteRegStr HKCU "${UNKEY}" "UninstallString" '"$INSTDIR\uninstall.exe"'

  ReadRegStr $0 HKLM "SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}" "pv"
  ReadRegStr $1 HKCU "Software\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}" "pv"
  StrCmp "$0$1" "" 0 +3
    IfSilent +2
      MessageBox MB_ICONEXCLAMATION "Не найден Microsoft Edge WebView2. Установите его с сайта Microsoft, иначе «Фокус» не запустится."

  ; при тихом обновлении (/S) страница Finish пропускается, поэтому запускаем приложение сами
  IfSilent 0 +2
    Exec '"$INSTDIR\Fokus.exe"'
SectionEnd

Section "Uninstall"
  nsExec::Exec 'taskkill /F /IM Fokus.exe'
  Sleep 500
  Delete "$DESKTOP\Фокус.lnk"
  Delete "$SMPROGRAMS\Фокус.lnk"
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "Fokus"
  DeleteRegKey HKCU "Software\Classes\AppUserModelId\${APPID}"
  DeleteRegKey HKCU "${UNKEY}"
  RMDir /r "$INSTDIR\whisper"
  Delete "$INSTDIR\Fokus.exe"
  Delete "$INSTDIR\*.dll"
  Delete "$INSTDIR\uninstall.exe"
  RMDir "$INSTDIR"
  ; задачи и копии пользователя намеренно не удаляются
SectionEnd