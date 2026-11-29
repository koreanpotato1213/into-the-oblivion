# Builds build\into-the-oblivion.zip for itch.io: ONLY the game files, with forward-slash entry names
# (Windows PowerShell's Compress-Archive writes backslashes, which can break on itch.io).
# Run it only when a package is wanted.
# Usage (from anywhere):  powershell -ExecutionPolicy Bypass -File build\make-zip.ps1
$root = Split-Path -Parent $PSScriptRoot
. (Join-Path $PSScriptRoot 'game-files.ps1')
$zipPath = Join-Path $PSScriptRoot 'into-the-oblivion.zip'

# index.html must sit at the ROOT of the zip.
$files = Get-GameFiles $root
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
if (Test-Path -LiteralPath $zipPath) { Remove-Item -LiteralPath $zipPath -Force }
$zip = [IO.Compression.ZipFile]::Open($zipPath, [IO.Compression.ZipArchiveMode]::Create)
try {
  foreach ($f in $files) {
    $entryName = $f.Replace('\', '/')
    [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, (Join-Path $root $f), $entryName, [IO.Compression.CompressionLevel]::Optimal)
  }
} finally { $zip.Dispose() }
"Built $zipPath"
"{0} files, {1:N0} bytes" -f $files.Count, (Get-Item -LiteralPath $zipPath).Length