param([Parameter(Mandatory=$true)][string]$AppPath, [string]$LogPath)
$ErrorActionPreference = 'Stop'
function Write-CloseLog([string]$Message) { if ($LogPath) { try { Add-Content -LiteralPath $LogPath -Value ((Get-Date -Format o)+' '+$Message) -ErrorAction SilentlyContinue } catch {} } }
try {
    # Match the executable itself. A directory-prefix match can also find the
    # installer/uninstaller and incorrectly report that the app is still open.
    $molenmixTarget = [IO.Path]::GetFullPath($AppPath)
    $molenmixExecutableName = [IO.Path]::GetFileName($molenmixTarget).Replace("'", "''")
    Write-CloseLog ('Controle: '+$molenmixTarget)
    function Test-MolenmixFilesReleased {
        foreach ($molenmixFile in @($molenmixTarget, (Join-Path ([IO.Path]::GetDirectoryName($molenmixTarget)) 'resources\app.asar'))) {
            if (Test-Path -LiteralPath $molenmixFile) {
                try { $molenmixHandle=[IO.File]::Open($molenmixFile, [IO.FileMode]::Open, [IO.FileAccess]::Read, [IO.FileShare]::None); $molenmixHandle.Dispose() } catch { return $false }
            }
        }
        return $true
    }
    function Get-MolenmixProcess {
        @(Get-CimInstance Win32_Process -Filter "Name='$molenmixExecutableName'" | Where-Object {
            $_.ExecutablePath -and [string]::Equals($_.ExecutablePath, $molenmixTarget, [StringComparison]::OrdinalIgnoreCase)
        })
    }
    foreach ($molenmixItem in (Get-MolenmixProcess)) {
        $molenmixProcess = Get-Process -Id $molenmixItem.ProcessId -ErrorAction SilentlyContinue
        if ($molenmixProcess -and $molenmixProcess.MainWindowHandle -ne 0) {
            [void]$molenmixProcess.CloseMainWindow()
        }
    }
    $molenmixDeadline = [DateTime]::UtcNow.AddSeconds(12)
    do {
        if ((Get-MolenmixProcess).Count -eq 0 -and (Test-MolenmixFilesReleased)) { Write-CloseLog 'App afgesloten; programmabestanden vrij.'; exit 0 }
        Start-Sleep -Milliseconds 250
    } while ([DateTime]::UtcNow -lt $molenmixDeadline)
    Write-CloseLog 'Afsluiten/vrijgeven duurde langer dan 12 seconden.'; exit 1
} catch { Write-CloseLog $_.Exception.Message; exit 2 }
