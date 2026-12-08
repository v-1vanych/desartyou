# Разово завантажує фото з dizartju.com у assets\img (далі все працює офлайн)
$ProgressPreference = 'SilentlyContinue'
$dst = Join-Path (Split-Path -Parent $PSScriptRoot) 'assets\img'
New-Item -ItemType Directory -Force -Path $dst | Out-Null
$base = 'https://dizartju.com/wp-content/'
$map = [ordered]@{
 'hero.jpg'='themes/emaurri/assets/img/photo_2023-04-06_14-10-17_1.jpg'; 'sl1.png'='uploads/2020/12/sl1.png'; 'sl2.png'='uploads/2020/12/sl2.png'
 'p1.jpg'='uploads/2026/10/Obkladinka-1.jpg'; 'p2.jpg'='uploads/2026/04/Obkladinka-1.jpg'; 'p3.jpg'='uploads/2025/07/Obkladinka-3.jpg'
 'p4.jpg'='uploads/2025/07/Obkladinka.jpg'; 'p5.jpg'='uploads/2024/08/Cover.jpg'; 'p6.jpg'='uploads/2024/06/Obkladinka.jpg'
 'p7.jpg'='uploads/2024/05/Obkladinka.jpg'; 'p8.jpg'='uploads/2023/12/Obkladinka-3.jpg'; 'p9.jpg'='uploads/2023/12/Obkladinka.jpg'
}
foreach ($k in $map.Keys) {
  $out = Join-Path $dst $k
  if (Test-Path $out) { continue }
  $u = $base + $map[$k]
  try { Invoke-WebRequest -Uri $u -OutFile $out -UseBasicParsing -TimeoutSec 60; Write-Host "ok  $k" }
  catch { try { Invoke-WebRequest -Uri ($u -replace '\.jpg$','-650x650.jpg') -OutFile $out -UseBasicParsing -TimeoutSec 30; Write-Host "650 $k" } catch { Write-Host "ERR $k" } }
}
