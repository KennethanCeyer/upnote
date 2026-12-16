$ErrorActionPreference = "Stop"
$Repo = "KennethanCeyer/upnote"
$InstallDir = if ($env:UPNOTE_INSTALL_DIR) { $env:UPNOTE_INSTALL_DIR } else { Join-Path $env:LOCALAPPDATA "upnote\bin" }
New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null
$Target = Join-Path $InstallDir "upnote.exe"
$Url = "https://github.com/$Repo/releases/latest/download/upnote-windows-x86_64.exe"
try {
    Invoke-WebRequest -Uri $Url -OutFile $Target -UseBasicParsing
    Write-Host "Installed upnote to $Target"
} catch {
    Write-Host "Prebuilt Windows binary not yet published; building from source with up..."
    $Tmp = Join-Path $env:TEMP "upnote-build-$(Get-Random)"
    git clone --depth 1 "https://github.com/$Repo.git" $Tmp
    Push-Location $Tmp
    $env:UP_PATH = "src"
    & up.exe build -O3 -o $Target src/main.up
    Pop-Location
    Remove-Item -Recurse -Force $Tmp
}
& $Target version
