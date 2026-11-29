# Rebuilds /dist with ONLY the game files, for Netlify Drop (drag the folder onto app.netlify.com/drop).
# Usage (from anywhere):  powershell -ExecutionPolicy Bypass -File build\make-dist.ps1
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
. (Join-Path $PSScriptRoot 'game-files.ps1')
$dist = Join-Path $root 'dist'
$files = Get-GameFiles $root

# empty /dist first so removed files do not linger (only ever this one folder)
if (Test-Path -LiteralPath $dist) { Remove-Item -LiteralPath $dist -Recurse -Force }
foreach ($f in $files) {
  $target = Join-Path $dist $f
  New-Item -ItemType Directory -Force -Path (Split-Path -Parent $target) | Out-Null
  Copy-Item -LiteralPath (Join-Path $root $f) -Destination $target
}
"Built $dist"
"{0} files" -f $files.Count