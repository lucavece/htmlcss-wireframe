param(
    [int]$Port = 8080,
    [switch]$OpenBrowser
)

$ErrorActionPreference = 'Stop'
$rootDir = [System.IO.Path]::GetFullPath($PSScriptRoot)

$mimeTypes = @{
    '.html' = 'text/html; charset=utf-8'
    '.htm'  = 'text/html; charset=utf-8'
    '.css'  = 'text/css; charset=utf-8'
    '.js'   = 'application/javascript; charset=utf-8'
    '.json' = 'application/json; charset=utf-8'
    '.jpg'  = 'image/jpeg'
    '.jpeg' = 'image/jpeg'
    '.png'  = 'image/png'
    '.gif'  = 'image/gif'
    '.svg'  = 'image/svg+xml'
    '.webp' = 'image/webp'
    '.ico'  = 'image/x-icon'
}

function Send-HttpResponse {
    param(
        [System.Net.Sockets.NetworkStream]$Stream,
        [int]$StatusCode,
        [string]$StatusText,
        [string]$ContentType,
        [byte[]]$BodyBytes
    )
    $headerText = "HTTP/1.1 $StatusCode $StatusText`r`n" +
                  "Content-Type: $ContentType`r`n" +
                  "Content-Length: $($BodyBytes.Length)`r`n" +
                  "Cache-Control: no-store`r`n" +
                  "Connection: close`r`n`r`n"
    $headerBytes = [System.Text.Encoding]::ASCII.GetBytes($headerText)
    $Stream.Write($headerBytes, 0, $headerBytes.Length)
    if ($BodyBytes.Length -gt 0) {
        $Stream.Write($BodyBytes, 0, $BodyBytes.Length)
    }
    $Stream.Flush()
}

$endpoint = New-Object System.Net.IPEndPoint ([System.Net.IPAddress]::Loopback, $Port)
$listener = New-Object System.Net.Sockets.TcpListener $endpoint

try {
    $listener.Start()
} catch {
    Write-Host "Errore: impossibile avviare il server su http://localhost:$Port/ ($($_.Exception.Message))" -ForegroundColor Red
    Write-Host "Prova un'altra porta: powershell -ExecutionPolicy Bypass -File .\server.ps1 -Port 8081" -ForegroundColor Yellow
    exit 1
}

$url = "http://localhost:$Port/"
Write-Host ""
Write-Host "=====================================================" -ForegroundColor Cyan
Write-Host "  DevFest 2026 - Server locale attivo!" -ForegroundColor Green
Write-Host "  URL: $url" -ForegroundColor White
Write-Host "  index.html NON viene modificato su disco." -ForegroundColor Gray
Write-Host "  Premi Ctrl+C per fermare il server." -ForegroundColor Gray
Write-Host "=====================================================" -ForegroundColor Cyan
Write-Host ""

if ($OpenBrowser) {
    Start-Process $url
}

try {
    while ($true) {
        if (-not $listener.Pending()) {
            Start-Sleep -Milliseconds 40
            continue
        }

        $client = $listener.AcceptTcpClient()
        try {
            $client.ReceiveTimeout = 3000
            $client.SendTimeout = 5000
            $stream = $client.GetStream()
            $reader = New-Object System.IO.StreamReader($stream, [System.Text.Encoding]::ASCII, $false, 1024, $true)

            $requestLine = $reader.ReadLine()
            if ([string]::IsNullOrWhiteSpace($requestLine)) {
                continue
            }

            # Drain HTTP headers
            while ($true) {
                $hdr = $reader.ReadLine()
                if ([string]::IsNullOrEmpty($hdr)) { break }
            }

            $parts = $requestLine.Split(' ')
            if ($parts.Length -lt 2) {
                $b = [System.Text.Encoding]::UTF8.GetBytes('400 Bad Request')
                Send-HttpResponse -Stream $stream -StatusCode 400 -StatusText 'Bad Request' -ContentType 'text/plain; charset=utf-8' -BodyBytes $b
                continue
            }

            $rawUrl = $parts[1]
            $qIdx = $rawUrl.IndexOf('?')
            if ($qIdx -ge 0) {
                $rawUrl = $rawUrl.Substring(0, $qIdx)
            }
            $rawPath = [System.Uri]::UnescapeDataString($rawUrl)
            if ($rawPath -eq '/' -or $rawPath -eq '') {
                $rawPath = '/index.html'
            }

            $relativePath = $rawPath.TrimStart('/').Replace('/', [System.IO.Path]::DirectorySeparatorChar)
            $fullPath = [System.IO.Path]::GetFullPath((Join-Path $rootDir $relativePath))

            # Security check: block path traversal outside workspace
            if (-not $fullPath.StartsWith($rootDir, [System.StringComparison]::OrdinalIgnoreCase)) {
                $b = [System.Text.Encoding]::UTF8.GetBytes('403 Forbidden')
                Send-HttpResponse -Stream $stream -StatusCode 403 -StatusText 'Forbidden' -ContentType 'text/plain; charset=utf-8' -BodyBytes $b
                continue
            }

            if (-not (Test-Path -LiteralPath $fullPath -PathType Leaf)) {
                $b = [System.Text.Encoding]::UTF8.GetBytes('404 Not Found')
                Send-HttpResponse -Stream $stream -StatusCode 404 -StatusText 'Not Found' -ContentType 'text/plain; charset=utf-8' -BodyBytes $b
                continue
            }

            if ($rawPath -ieq '/index.html') {
                # Read index.html read-only and inject CSS/JS only in memory
                $html = [System.IO.File]::ReadAllText($fullPath, [System.Text.Encoding]::UTF8)

                $cssTag = '    <link rel="stylesheet" href="/style.css">' + [Environment]::NewLine
                $jsTag  = '    <script src="/script.js" defer></script>' + [Environment]::NewLine

                if ($html -match '(?i)</head>') {
                    $html = [regex]::Replace($html, '(?i)</head>', ($cssTag + '</head>'), 1)
                } else {
                    $html = $cssTag + $html
                }

                if ($html -match '(?i)</body>') {
                    $html = [regex]::Replace($html, '(?i)</body>', ($jsTag + '</body>'), 1)
                } else {
                    $html = $html + $jsTag
                }

                $bytes = [System.Text.Encoding]::UTF8.GetBytes($html)
                Send-HttpResponse -Stream $stream -StatusCode 200 -StatusText 'OK' -ContentType 'text/html; charset=utf-8' -BodyBytes $bytes
            } else {
                $ext = [System.IO.Path]::GetExtension($fullPath).ToLowerInvariant()
                $contentType = if ($mimeTypes.ContainsKey($ext)) { $mimeTypes[$ext] } else { 'application/octet-stream' }
                $bytes = [System.IO.File]::ReadAllBytes($fullPath)
                Send-HttpResponse -Stream $stream -StatusCode 200 -StatusText 'OK' -ContentType $contentType -BodyBytes $bytes
            }
        } catch {
            # Ignore abrupt client disconnects
        } finally {
            $client.Close()
        }
    }
} finally {
    $listener.Stop()
    Write-Host "Server fermato." -ForegroundColor Yellow
}
