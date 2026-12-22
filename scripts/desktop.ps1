$ErrorActionPreference="Stop"
Set-Location (Split-Path $PSScriptRoot)
$version='1.0.2903.40'
New-Item raw -ItemType Directory -Force | Out-Null
$expected='EF128016DD1E51C59178C827ED5B8AA3322C57AFA8675D930F8109505542AD74'
if(!(Test-Path raw/wv.zip) -or (Get-FileHash raw/wv.zip).Hash -ne $expected){
  curl.exe -fsSL --retry 3 "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$version/microsoft.web.webview2.$version.nupkg" -o raw/wv.zip
  if($LASTEXITCODE){throw "SDK download failed"}
}
if((Get-FileHash raw/wv.zip).Hash -ne $expected){throw "SDK checksum mismatch"}
Expand-Archive raw/wv.zip raw/wv -Force
Add-Type -AssemblyName System.Drawing
$bitmap=[Drawing.Bitmap]::new(64,64)
$g=[Drawing.Graphics]::FromImage($bitmap)
$g.Clear([Drawing.Color]::FromArgb(172,65,43))
$g.TextRenderingHint='AntiAliasGridFit'
$font=[Drawing.Font]::new('KaiTi',50,[Drawing.FontStyle]::Bold,[Drawing.GraphicsUnit]::Pixel)
$fmt=[Drawing.StringFormat]::new()
$fmt.Alignment=$fmt.LineAlignment='Center'
$g.DrawString('韵',$font,[Drawing.Brushes]::White,[Drawing.PointF]::new(32,32),$fmt)
$icon=[Drawing.Icon]::FromHandle($bitmap.GetHicon())
$file=[IO.File]::Create((Join-Path $PWD 'raw/app.ico'))
$icon.Save($file)
$file.Dispose()
$icon.Dispose()
$font.Dispose()
$g.Dispose()
$bitmap.Dispose()
$opts=@('/nologo','/target:winexe','/platform:x64','/optimize+','/out:寻韵.exe','/win32icon:raw/app.ico','/win32manifest:scripts/app.manifest')
foreach($name in 'Core','WinForms'){
  $dll="Microsoft.Web.WebView2.$name.dll"
  $opts+="/reference:raw/wv/lib/net462/$dll"
  $opts+="/resource:raw/wv/lib/net462/$dll,$dll"
}
foreach($path in 'index.html','app.js','landscape.png','corpus.js','pinyin.js','LICENSE','LICENSE-upstream','LICENSE-xinhua','LICENSE-poetry','LICENSE-pinyin','raw/wv/LICENSE.txt','raw/wv/NOTICE.txt','raw/wv/runtimes/win-x64/native/WebView2Loader.dll'){
  $opts+="/resource:$path,$(Split-Path $path -Leaf)"
}
& "$env:windir/Microsoft.NET/Framework64/v4.0.30319/csc.exe" @opts .\scripts\Desktop.cs
if($LASTEXITCODE){throw "Compilation failed"}

