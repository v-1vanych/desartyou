# Локальний сервер лендингу. Зупиняється сам, коли вкладку закрили (немає /__ping 12 с).
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$port = 8787
while ($port -lt 8820) {
  $busy = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
  if (-not $busy) { break }; $port++
}
$l = New-Object System.Net.HttpListener
$l.Prefixes.Add("http://localhost:$port/"); $l.Start()
$mime = @{'.html'='text/html; charset=utf-8';'.js'='text/javascript; charset=utf-8';'.css'='text/css; charset=utf-8';'.jpg'='image/jpeg';'.png'='image/png';'.ico'='image/x-icon';'.svg'='image/svg+xml';'.json'='application/json';'.txt'='text/plain; charset=utf-8';'.mp4'='video/mp4'}
Start-Process "http://localhost:$port/"
Write-Host "RADETSKA landing: http://localhost:$port/  (закрийте вкладку — сервер зупиниться)"
$last = Get-Date; $first = $false
while ($l.IsListening) {
  $task = $l.GetContextAsync()
  while (-not $task.Wait(1000)) {
    if ($first -and ((Get-Date) - $last).TotalSeconds -gt 12) { $l.Stop(); exit }
    if (-not $first -and ((Get-Date) - $last).TotalSeconds -gt 120) { $l.Stop(); exit }
  }
  $c = $task.Result; $p = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath)
  try {
    if ($p -eq '/__ping') { $last = Get-Date; $first = $true; $c.Response.StatusCode = 204; $c.Response.Close(); continue }
    if ($p -eq '/') { $p = '/index.html' }
    $f = [IO.Path]::GetFullPath((Join-Path $root $p.TrimStart('/')))
    if (-not $f.StartsWith($root) -or -not (Test-Path $f -PathType Leaf)) { $c.Response.StatusCode = 404; $c.Response.Close(); continue }
    $b = [IO.File]::ReadAllBytes($f); $ext = [IO.Path]::GetExtension($f).ToLower()
    $c.Response.ContentType = $(if ($mime[$ext]) { $mime[$ext] } else { 'application/octet-stream' })
    $c.Response.ContentLength64 = $b.Length; $c.Response.OutputStream.Write($b, 0, $b.Length); $c.Response.Close()
  } catch { try { $c.Response.StatusCode = 500; $c.Response.Close() } catch {} }
}
