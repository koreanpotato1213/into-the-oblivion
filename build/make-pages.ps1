# Builds build\github-pages\ : the game files ready to drag into a GitHub repository (GitHub Pages).
# Same game files as the itch.io zip (index.html at the root), plus an empty .nojekyll file so GitHub serves them as they are.
# Usage:  powershell -ExecutionPolicy Bypass -File build\make-pages.ps1
$root = Split-Path -Parent $PSScriptRoot
$out = Join-Path $PSScriptRoot 'github-pages'
if (Test-Path -LiteralPath $out) { Remove-Item -LiteralPath $out -Recurse -Force }
New-Item -ItemType Directory -Force $out | Out-Null

$files = @('index.html', 'main.js', 'style.css')
foreach ($dir in 'core', 'data', 'systems', 'scenes', 'ui') {
  Get-ChildItem -LiteralPath (Join-Path $root $dir) -Recurse -File | ForEach-Object { $files += $_.FullName.Substring($root.Length + 1) }
}
foreach ($f in $files) {
  if ($f -notmatch '\.(js|css|html)$') { throw "Unexpected file type in the game folders: $f" }
  $dest = Join-Path $out $f
  New-Item -ItemType Directory -Force (Split-Path -Parent $dest) | Out-Null
  Copy-Item -LiteralPath (Join-Path $root $f) -Destination $dest
}
[IO.File]::WriteAllBytes((Join-Path $out '.nojekyll'), [byte[]]@())
"Built $out"
"{0} game files + .nojekyll" -f $files.Count