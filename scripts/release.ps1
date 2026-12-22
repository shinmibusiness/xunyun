$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot)
$version = (Get-Content package.json -Raw | ConvertFrom-Json).version
if ($version -notmatch '^\d+\.\d+\.\d+$') { throw 'Expected numeric version' }
$dir = "dist/v$version"
New-Item -ItemType Directory -Force $dir | Out-Null
& ./scripts/desktop.ps1
$exe = "$dir/XunYun-$version-win-x64.exe"
$zip = "$dir/XunYun-$version-web.zip"
Copy-Item -LiteralPath '寻韵.exe' -Destination $exe -Force
$test = Start-Process -FilePath (Resolve-Path $exe).Path -WorkingDirectory (Resolve-Path $dir).Path -ArgumentList '--self-test' -WindowStyle Hidden -PassThru
if (!$test.WaitForExit(90000) -or $test.ExitCode -ne 0) { throw 'Desktop self-test failed' }
$files = @('index.html','app.js','pinyin.js','corpus.js','landscape.png','LICENSE','LICENSE-poetry','LICENSE-upstream','LICENSE-pinyin','LICENSE-xinhua','LICENSE-WebView2','NOTICE-WebView2','THIRD_PARTY.md','PRIVACY.md')
Compress-Archive -LiteralPath $files -DestinationPath $zip -Force
$hashes = foreach ($item in @($exe,$zip)) {
    (Get-FileHash -LiteralPath $item -Algorithm SHA256).Hash.ToLowerInvariant() + '  ' + (Split-Path $item -Leaf)
}
$hashes | Set-Content "$dir/SHA256SUMS.txt" -Encoding ascii
Write-Output "Verified desktop build. Release assets in $dir"
