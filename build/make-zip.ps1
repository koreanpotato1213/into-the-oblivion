# Builds build\RTDX_AI_Portfolio.zip for itch.io: ONLY the game files, with forward-slash entry names
# (Windows PowerShell's Compress-Archive writes backslashes, which can break on itch.io).
# Usage (from anywhere):  powershell -ExecutionPolicy Bypass -File build\make-zip.ps1
$root = Split-Path -Parent $PSScriptRoot
$zipPath = Join-Path $PSScriptRoot 'RTDX_AI_Portfolio.zip'

# index.html must sit at the ROOT of the zip.
$files = @('index.html', 'main.js', 'style.css')
foreach ($dir in 'core', 'data', 'systems', 'scenes', 'ui') {
  Get-ChildItem -LiteralPath (Join-Path $root $dir) -Recurse -File | ForEach-Object { $files += $_.FullName.Substring($root.Length + 1) }
}
$allowed = '\.(js|css|html)$'
foreach ($f in $files) { if ($f -notmatch $allowed) { throw "Unexpected file type in the game folders: $f" } }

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