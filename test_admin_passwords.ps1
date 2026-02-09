$headers = @{ "Content-Type" = "application/json" }
$url = "http://localhost:4090/api/v1/auth/login"

function Test-Pass {
    param([string]$pass)
    Write-Host "Testing password: $pass ... " -NoNewline
    try {
        $body = @{ email = "admin@techinstit.com"; password = $pass } | ConvertTo-Json
        $resp = Invoke-RestMethod -Uri $url -Method Post -Headers $headers -Body $body -ErrorAction Stop
        Write-Host "SUCCESS!" -ForegroundColor Green
    }
    catch {
        Write-Host "FAILED ($($_.Exception.Message))" -ForegroundColor Red
    }
}

Test-Pass "InitialSecurePass123!"
Test-Pass "SecurePass123!"
Test-Pass "admin"
Test-Pass "password"
Test-Pass "123456"
