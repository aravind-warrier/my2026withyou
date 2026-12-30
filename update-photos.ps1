$ErrorActionPreference = 'Stop'

$root = $PSScriptRoot
$photosDir = Join-Path $root 'photos'
$months = 'january','february','march','april','may','june','july','august','september','october','november','december'
$folders = $months + 'more'
$allowed = '.jpg','.jpeg','.png','.webp','.gif','.avif'
$maxBytes = 1.5MB

foreach ($f in $folders) {
    $p = Join-Path $photosDir $f
    if (-not (Test-Path $p)) { New-Item -ItemType Directory -Path $p | Out-Null }
}

$lines = New-Object System.Collections.Generic.List[string]
$empty = New-Object System.Collections.Generic.List[string]
$warnings = New-Object System.Collections.Generic.List[string]
$total = 0

foreach ($f in $folders) {
    $files = Get-ChildItem -Path (Join-Path $photosDir $f) -File |
        Where-Object { $allowed -contains $_.Extension.ToLower() } |
        Sort-Object Name

    Get-ChildItem -Path (Join-Path $photosDir $f) -File | ForEach-Object {
        $ext = $_.Extension.ToLower()
        if ($ext -eq '.heic' -or $ext -eq '.heif') {
            $warnings.Add("$f\$($_.Name): HEIC photos do not show in browsers - convert to JPG first.")
        } elseif ($allowed -notcontains $ext -and $_.Name -ne 'README.txt') {
            $warnings.Add("$f\$($_.Name): not a supported picture type, skipped.")
        }
    }

    $paths = @()
    foreach ($file in $files) {
        $paths += (ConvertTo-Json -Compress ("photos/$f/" + $file.Name))
        if ($file.Length -gt $maxBytes) {
            $mb = [math]::Round($file.Length / 1MB, 1)
            $warnings.Add("$f\$($file.Name): $mb MB - big photos load slowly on a phone (try under 1 MB).")
        }
    }
    $total += $paths.Count
    $lines.Add('  "' + $f + '": [' + ($paths -join ', ') + ']')

    $label = $f.PadRight(10)
    Write-Host ("  {0} {1} photo(s)" -f $label, $paths.Count)
    if ($paths.Count -eq 0 -and $f -ne 'more') { $empty.Add($f) }
}

$out = "/* Made by UPDATE-PHOTOS.bat - run it again whenever you add, remove or rename photos. */`n" +
       "window.PHOTOS = {`n" + ($lines -join ",`n") + "`n};`n"
[System.IO.File]::WriteAllText((Join-Path $root 'photos.js'), $out, (New-Object System.Text.UTF8Encoding($false)))

Write-Host ""
Write-Host "photos.js updated - $total photo(s) in total." -ForegroundColor Green

if ($empty.Count -gt 0) {
    Write-Host ""
    Write-Host ("Months with no photos of their own: " + ($empty -join ', '))
    $moreCount = ($out -split "`n" | Where-Object { $_ -match '^  "more": \[\]' }).Count
    if ($moreCount -gt 0) {
        Write-Host "  Put some photos in photos\more and they will be shared between those months."
    } else {
        Write-Host "  The photos in photos\more will be shared between those months."
    }
}

if ($warnings.Count -gt 0) {
    Write-Host ""
    Write-Host "Things to check:" -ForegroundColor Yellow
    $warnings | ForEach-Object { Write-Host "  - $_" -ForegroundColor Yellow }
}
