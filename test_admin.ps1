try {
    $response = Invoke-RestMethod -Uri "http://localhost:4090/api/v1/auth/login" -Method Post -Headers @{"Content-Type" = "application/json" } -Body (@{email = "admin@techinstit.com"; password = "InitialSecurePass123!" } | ConvertTo-Json) -ErrorAction Stop
    Write-Host "Success: $($response | ConvertTo-Json)"
}
catch {
    Write-Host "Error: $($_.Exception.Message)"
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader $_.Exception.Response.GetResponseStream()
        Write-Host "Body: $($reader.ReadToEnd())"
    }
}
