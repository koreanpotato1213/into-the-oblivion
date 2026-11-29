# Shared by make-dist.ps1 and make-zip.ps1: the list of files that make up the game, and nothing else
# (no tests, notes, design documents or scripts).
function Get-GameFiles($root) {
  $files = @('index.html', 'main.js', 'style.css')
  foreach ($dir in 'core', 'data', 'systems', 'scenes', 'ui') {
    Get-ChildItem -LiteralPath (Join-Path $root $dir) -Recurse -File | ForEach-Object { $files += $_.FullName.Substring($root.Length + 1) }
  }
  foreach ($f in $files) { if ($f -notmatch '\.(js|css|html)$') { throw "Unexpected file type in the game folders: $f" } }
  return $files
}