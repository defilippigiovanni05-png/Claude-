# Diagnosi Wi-Fi per Windows - esegui con:
#   powershell -ExecutionPolicy Bypass -File .\wifi-diagnosi.ps1
# Il risultato viene salvato sul Desktop in wifi-report.txt

$out = Join-Path ([Environment]::GetFolderPath('Desktop')) 'wifi-report.txt'
Start-Transcript -Path $out -Force | Out-Null

function Titolo($t) { Write-Host "`n==================== $t ====================" -ForegroundColor Cyan }

function Test-Latenza($target, $n = 30) {
    $p = New-Object System.Net.NetworkInformation.Ping
    $times = @(); $lost = 0
    for ($i = 0; $i -lt $n; $i++) {
        try {
            $r = $p.Send($target, 1000)
            if ($r.Status -eq 'Success') { $times += $r.RoundtripTime } else { $lost++ }
        } catch { $lost++ }
        Start-Sleep -Milliseconds 100
    }
    if ($times.Count -gt 1) {
        $jit = 0; for ($i = 1; $i -lt $times.Count; $i++) { $jit += [math]::Abs($times[$i] - $times[$i-1]) }
        $jit = [math]::Round($jit / ($times.Count - 1), 1)
        $avg = [math]::Round(($times | Measure-Object -Average).Average, 1)
        $max = ($times | Measure-Object -Maximum).Maximum
        "{0,-16} media {1,6} ms | max {2,5} ms | jitter {3,5} ms | persi {4}/{5}" -f $target, $avg, $max, $jit, $lost, $n
    } else { "{0,-16} NON RAGGIUNGIBILE (persi {1}/{2})" -f $target, $lost, $n }
}

Titolo "CONNESSIONE WI-FI ATTUALE"
netsh wlan show interfaces

Titolo "RETI WI-FI VICINE (interferenze)"
$raw = netsh wlan show networks mode=bssid
$raw
$chan = $raw | Select-String -Pattern '^\s*(Canale|Channel)\s*:\s*(\d+)' | ForEach-Object { [int]$_.Matches[0].Groups[2].Value }
Write-Host "`nNumero di reti per canale:"
$chan | Group-Object | Sort-Object { [int]$_.Name } | ForEach-Object { "  Canale {0,3}: {1} reti" -f $_.Name, $_.Count }

Titolo "LATENZA E PERDITA PACCHETTI"
$gw = (Get-NetRoute -DestinationPrefix '0.0.0.0/0' | Sort-Object RouteMetric | Select-Object -First 1).NextHop
Write-Host "Router (gateway): $gw"
Test-Latenza $gw
Test-Latenza '1.1.1.1'
Test-Latenza '8.8.8.8'

Titolo "TEMPO DI RISPOSTA DNS"
foreach ($h in 'google.com','youtube.com','netflix.com') {
    $t = Measure-Command { try { Resolve-DnsName $h -DnsOnly -ErrorAction Stop | Out-Null } catch {} }
    "{0,-14} {1} ms" -f $h, [math]::Round($t.TotalMilliseconds)
}
Get-DnsClientServerAddress -AddressFamily IPv4 | Where-Object ServerAddresses | Format-Table InterfaceAlias, ServerAddresses -AutoSize

Titolo "DISPOSITIVI SULLA RETE"
$ip = (Get-NetIPConfiguration | Where-Object { $_.IPv4DefaultGateway } | Select-Object -First 1).IPv4Address.IPAddress
$base = ($ip -split '\.')[0..2] -join '.'
Write-Host "Scansione di $base.1-254 in corso..."
$tasks = 1..254 | ForEach-Object { (New-Object System.Net.NetworkInformation.Ping).SendPingAsync("$base.$_", 800) }
try { [Threading.Tasks.Task]::WaitAll($tasks) } catch {}
Start-Sleep 1
$devs = Get-NetNeighbor -AddressFamily IPv4 | Where-Object { $_.IPAddress -like "$base.*" -and $_.State -ne 'Unreachable' -and $_.LinkLayerAddress -ne 'FF-FF-FF-FF-FF-FF' -and $_.LinkLayerAddress -ne '00-00-00-00-00-00' }
$devs | ForEach-Object {
    $name = try { [Net.Dns]::GetHostEntry($_.IPAddress).HostName } catch { '?' }
    [pscustomobject]@{ IP = $_.IPAddress; MAC = $_.LinkLayerAddress; Nome = $name }
} | Sort-Object { [version]$_.IP } | Format-Table -AutoSize
Write-Host "Totale dispositivi trovati: $(@($devs).Count)"

Titolo "PROGRAMMI DI QUESTO PC CHE USANO LA RETE"
Get-NetTCPConnection -State Established -ErrorAction SilentlyContinue |
    Group-Object OwningProcess | Sort-Object Count -Descending | Select-Object -First 12 |
    ForEach-Object { $pr = Get-Process -Id $_.Name -ErrorAction SilentlyContinue; "{0,-30} {1,4} connessioni" -f $pr.ProcessName, $_.Count }

Titolo "SPEED TEST (download 25 MB)"
try {
    $sw = [Diagnostics.Stopwatch]::StartNew()
    $wc = New-Object Net.WebClient
    $data = $wc.DownloadData('https://speed.cloudflare.com/__down?bytes=25000000')
    $sw.Stop()
    "Download: {0} Mbit/s" -f [math]::Round(($data.Length * 8 / 1e6) / $sw.Elapsed.TotalSeconds, 1)
} catch { "Speed test non riuscito: $($_.Exception.Message)" }

Stop-Transcript | Out-Null
Write-Host "`nFATTO! Report salvato in: $out" -ForegroundColor Green
Write-Host "Apri il file e incolla il contenuto nella chat." -ForegroundColor Green
