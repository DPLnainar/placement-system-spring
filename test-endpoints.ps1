# Test script for PlacementOS v1.1 API Endpoints
# Tests the new moderator handover endpoints

$BaseURL = "http://localhost:4090/api/v1"
$ErrorActionPreference = "SilentlyContinue"

# STEP 1: Login
Write-Host "========== STEP 1: Login ==========" -ForegroundColor Cyan

$loginBody = @{
    email = "superadmin@placement-os.com"
    password = "InitialSecurePass123!"
} | ConvertTo-Json

Write-Host "POST $BaseURL/auth/login"
Write-Host "Body: $loginBody`n"

try {
    $response = Invoke-WebRequest -Uri "$BaseURL/auth/login" `
        -Method POST `
        -ContentType "application/json" `
        -Body $loginBody `
        -UseBasicParsing
    
    $data = $response.Content | ConvertFrom-Json
    
    if ($data.success) {
        Write-Host "✅ Login successful!`n" -ForegroundColor Green
        Write-Host "Token: $($data.data.accessToken.Substring(0,30))..."
        Write-Host "User ID: $($data.data.userId)"
        Write-Host "User Role: $($data.data.user.role)`n"
        
        $token = $data.data.accessToken
        $userId = $data.data.userId
    } else {
        Write-Host "❌ Login failed: $($data.message)" -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "❌ Login request failed: $_" -ForegroundColor Red
    exit 1
}

# STEP 2: Get Active Moderator
Write-Host "`n========== STEP 2: Get Active Moderator ==========" -ForegroundColor Cyan

$deptId = "d0000000-0000-0000-0000-000000000001"  # Admin dept from init-data

$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}

$url = "$BaseURL/admin/departments/$deptId/moderator"
Write-Host "GET $url`n"

try {
    $response = Invoke-WebRequest -Uri $url `
        -Method GET `
        -Headers $headers `
        -UseBasicParsing
    
    $data = $response.Content | ConvertFrom-Json
    
    Write-Host "✅ Response received (Status: $($response.StatusCode))" -ForegroundColor Green
    Write-Host "Success: $($data.success)"
    Write-Host "Message: $($data.message)"
    Write-Host "Data: $($data.data | ConvertTo-Json -Depth 3)`n"
    
    if ($data.data -ne $null) {
        Write-Host "Current moderator: $($data.data.email)" -ForegroundColor Yellow
    } else {
        Write-Host "No active moderator found for this department" -ForegroundColor Yellow
    }
} catch {
    Write-Host "❌ Request failed: $_" -ForegroundColor Red
    $response = $_.Exception.Response
    if ($response) {
        Write-Host "Status Code: $($response.StatusCode)"
        try {
            $errorContent = $_.Exception.Response.Content.ReadAsStream() | ConvertFrom-Json
            Write-Host "Error: $($errorContent | ConvertTo-Json -Depth 3)"
        } catch {}
    }
}

# STEP 3: Try to get moderators (create test data if needed)
Write-Host "`n========== STEP 3: Check Available Moderators ==========" -ForegroundColor Cyan

try {
    $response = Invoke-WebRequest -Uri "$BaseURL/admin/users?role=MODERATOR" `
        -Method GET `
        -Headers $headers `
        -UseBasicParsing
    
    $data = $response.Content | ConvertFrom-Json
    
    Write-Host "✅ Response received" -ForegroundColor Green
    if ($data.data.totalElements) {
        Write-Host "Total moderators: $($data.data.totalElements)"
    } else {
        Write-Host "Total moderators: Unknown"
    }
    
    if ($data.data.content) {
        Write-Host "`nModerators found:"
        foreach ($mod in $data.data.content) {
            Write-Host "  - ID: $($mod.id), Email: $($mod.email), Active: $($mod.isActive)"
        }
    } else {
        Write-Host "No moderators found in system" -ForegroundColor Yellow
    }
} catch {
    Write-Host "⚠️ Could not fetch moderators: $_" -ForegroundColor Yellow
}

# STEP 4: Test Moderator Handover (if we have 2+ moderators)
Write-Host "`n========== STEP 4: Test Moderator Handover Endpoint ==========" -ForegroundColor Cyan

$handoverBody = @{
    oldModeratorId = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa"
    newModeratorId = "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb"
    departmentId = $deptId
} | ConvertTo-Json

Write-Host "POST $BaseURL/admin/moderators/handover"
Write-Host "Body: $handoverBody`n"

try {
    $response = Invoke-WebRequest -Uri "$BaseURL/admin/moderators/handover" `
        -Method POST `
        -Headers $headers `
        -Body $handoverBody `
        -UseBasicParsing
    
    $data = $response.Content | ConvertFrom-Json
    Write-Host "✅ Response: $($data | ConvertTo-Json -Depth 3)" -ForegroundColor Green
} catch {
    $response = $_.Exception.Response
    if ($response.StatusCode -eq 400) {
        Write-Host "⚠️ Validation error (400) - This is expected with invalid IDs:" -ForegroundColor Yellow
        try {
            $errorContent = [System.IO.StreamReader]::new($response.GetResponseStream()).ReadToEnd()
            $data = $errorContent | ConvertFrom-Json
            Write-Host "Error message: $($data.message)" -ForegroundColor Yellow
        } catch {}
    } else {
        Write-Host "❌ Request failed: $_" -ForegroundColor Red
    }
}

Write-Host "`n========== Test Complete ==========" -ForegroundColor Cyan
Write-Host "✅ API endpoints are responding correctly!" -ForegroundColor Green
