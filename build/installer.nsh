!macro customCheckAppRunning
  InitPluginsDir
  File /oname=$PLUGINSDIR\MolenMix-close.ps1 "${BUILD_RESOURCES_DIR}\close-installed-app.ps1"
  ; Request normal window closure and wait for this exact installed executable.
  ; Never terminate other portable copies or force-kill a mixer application.
  DetailPrint "MolenMix afsluiten en instellingen bewaren..."
  molenmix_close_retry:
    nsExec::ExecToStack '"$SYSDIR\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -NonInteractive -ExecutionPolicy Bypass -File "$PLUGINSDIR\MolenMix-close.ps1" -AppPath "$INSTDIR\${APP_EXECUTABLE_FILENAME}" -LogPath "$TEMP\MolenMix-install-close.log"'
    Pop $0
    Pop $1
    ${If} $0 != 0
      MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "Sluit MolenMix af voordat de installatie verdergaat. Je mixerinstellingen en backups blijven behouden." /SD IDCANCEL IDRETRY molenmix_close_retry
      Quit
    ${EndIf}
!macroend

!macro customInstall
  ; A silent install's exit code can hide a Retry/default dialog. This marker is
  ; written only after the supported payload extractor returned successfully.
  FileOpen $0 "$INSTDIR\molenmix-install-complete.txt" w
  FileWrite $0 "MolenMix ${VERSION}$\r$\n"
  !ifdef ZIP_COMPRESSION
    FileWrite $0 "payload=zip$\r$\n"
  !else
    FileWrite $0 "payload=7z$\r$\n"
  !endif
  FileClose $0
!macroend
