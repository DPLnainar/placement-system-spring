$headers = @{ "Content-Type" = "application/json" }
$url = "http://localhost:4090/api/v1/auth/login"

function Test-Login {
    param($role, $email, $pass)
    Write-Host "Testing $role ($email) with pass '$pass' ... " -NoNewline
    try {
        $body = @{ email = $email; password = $pass } | ConvertTo-Json
        $resp = Invoke-RestMethod -Uri $url -Method Post -Headers $headers -Body $body -ErrorAction Stop
        if ($resp.success) {
            Write-Host "SUCCESS" -ForegroundColor Green
        }
        else {
            Write-Host "FAILED (Response indicated failure)" -ForegroundColor Red
        }
    }
    catch {
        Write-Host "FAILED ($($_.Exception.Message))" -ForegroundColor Red
    }
}

Test-Login "SUPERADMIN" "superadmin@placement-os.com" "InitialSecurePass123!"
Test-Login "ADMIN" "admin@techinstit.com" "SecurePass123!"
Test-Login "MODERATOR" "mod.cs@techinstit.com" "SecurePass123!"
Test-Login "STUDENT" "rohan@techinstit.com" "SecurePass123!"
