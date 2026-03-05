# PowerShell script to generate all kolam types via API
# Usage: .\generate-all-via-api.ps1

$baseUrl = "http://localhost:3000/api/generate-Kolams"
$types = @("1d", "diamond", "lotus", "star")
$sizes = @(5, 7, 9, 11, 13)

Write-Host "🎨 Generating all kolam types via API..." -ForegroundColor Cyan
Write-Host ""

$successCount = 0
$errorCount = 0

foreach ($type in $types) {
    Write-Host "📐 Generating $type kolams:" -ForegroundColor Yellow
    
    # Adjust sizes based on type
    $typeSizes = if ($type -eq "1d") { @(5, 7, 9, 11, 13) } else { @(5, 7, 9) }
    
    foreach ($size in $typeSizes) {
        try {
            Write-Host "  ⏳ Generating $type kolam (size: $size)..." -NoNewline
            
            $url = "$baseUrl?type=$type&size=$size"
            $response = Invoke-WebRequest -Uri $url -UseBasicParsing -ErrorAction Stop
            
            if ($response.StatusCode -eq 200) {
                $result = $response.Content | ConvertFrom-Json
                if ($result.success) {
                    Write-Host " ✅ Saved: $($result.filePath)" -ForegroundColor Green
                    $successCount++
                } else {
                    Write-Host " ❌ Failed: $($result.error)" -ForegroundColor Red
                    $errorCount++
                }
            } else {
                Write-Host " ❌ HTTP Error: $($response.StatusCode)" -ForegroundColor Red
                $errorCount++
            }
            
            # Small delay to avoid rate limiting
            Start-Sleep -Milliseconds 200
            
        } catch {
            Write-Host " ❌ Error: $($_.Exception.Message)" -ForegroundColor Red
            $errorCount++
        }
    }
    Write-Host ""
}

Write-Host "=" * 60 -ForegroundColor Cyan
Write-Host "✅ Generation complete!" -ForegroundColor Green
Write-Host "   Success: $successCount kolams" -ForegroundColor Green
Write-Host "   Errors: $errorCount kolams" -ForegroundColor $(if ($errorCount -gt 0) { "Red" } else { "Green" })
Write-Host "=" * 60 -ForegroundColor Cyan



