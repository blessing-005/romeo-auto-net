Romeo Auto Net — FINAL PRODUCTION-READY PROJECT

1. Extract this ZIP.
2. Open the romeo-auto-net folder in VS Code.
3. In PowerShell run:
   Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force
   Get-ChildItem -Recurse -Filter *.ps1 | Unblock-File
   .\DEPLOY.ps1

The public application uses the existing browser-safe Supabase configuration.
Never place service-role or privileged secrets in frontend files.
