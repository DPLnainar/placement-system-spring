$headers = @{
    "Content-Type" = "application/json"
}

$baseUrl = "http://localhost:4090/api/v1/auth/login"

function Test-Login {
    param (
        [string]$email,
        [string]$password,
        [string]$role
    )

    $body = @{
        email    = $email
        password = $password
    } | ConvertTo-Json

    Write-Host "Testing login for $role ($email)..." -NoNewline

    try {
        $response = Invoke-RestMethod -Uri $baseUrl -Method Post -Headers $headers -Body $body -ErrorAction Stop
        Write-Host " SUCCESS" -ForegroundColor Green
        # Write-Host "Response: $($response | ConvertTo-Json -Depth 2)"
    }
    catch {
        Write-Host " FAILED" -ForegroundColor Red
        Write-Host "Error: $($_.Exception.Message)"
        if ($_.Exception.Response) {
            # Read the response stream if available
            $reader = New-Object System.IO.StreamReader $_.Exception.Response.GetResponseStream()
            $responseBody = $reader.ReadToEnd()
            Write-Host "Response Body: $responseBody"
        }
    }
}

# Test Superadmin
Test-Login -email "superadmin@placement-os.com" -password "InitialSecurePass123!" -role "SUPERADMIN"

# Test Admin
Test-Login -email "admin@techinstit.com" -password "InitialSecurePass123!" -role "ADMIN"

# Test Moderator
Test-Login -email "mod.cs@techinstit.com" -password "InitialSecurePass123!" -role "MODERATOR"

# Test Student (Should work according to user)
Test-Login -email "rohan@techinstit.com" -password "InitialSecurePass123!" -role "STUDENT"
