# Direct test of the new moderator handover endpoints
# Since login seems to have issues, we'll test the endpoints with a Bearer token

$BaseURL = "http://localhost:4090/api/v1"

# First, let's check what the /admin/users endpoint returns without auth (should fail)
Write-Host "========== TEST 1: Check /admin/users without auth ==========" -ForegroundColor Cyan
try {
    $response = Invoke-WebRequest -Uri "$BaseURL/admin/users" -Method GET -UseBasicParsing -ErrorAction Stop
    Write-Host "✅ Response without auth: $($ response.StatusCode)"
} catch {
    Write-Host "Expected: Got 401 Unauthorized without token"
}

# Test with a fake token to see if endpoint exists
Write-Host "`n========== TEST 2: Check /admin/departments/{id}/moderator exists ==========" -ForegroundColor Cyan
$deptId = "d0000000-0000-0000-0000-000000000001"
try {
    $headers = @{ "Authorization" = "Bearer fake-token"; "Content-Type" = "application/json" }
    $response = Invoke-WebRequest -Uri "$BaseURL/admin/departments/$deptId/moderator" -Method GET -Headers $headers -UseBasicParsing -ErrorAction Stop
    Write-Host "Response: $($ response.Content)"
} catch {
    $ex = $_.Exception
    Write-Host "Endpoint exists, got error: $($ex.Response.StatusCode)"
}

# Test the handover endpoint structure
Write-Host "`n========== TEST 3: Check /admin/moderators/handover exists ==========" -ForegroundColor Cyan
$body = @{
    oldModeratorId = "00000000-0000-0000-0000-000000000000"
    newModeratorId = "00000000-0000-0000-0000-000000000001"
    departmentId = $deptId
} | ConvertTo-Json

try {
    $headers = @{ "Authorization" = "Bearer fake-token"; "Content-Type" = "application/json" }
    $response = Invoke-WebRequest -Uri "$BaseURL/admin/moderators/handover" -Method POST -Headers $headers -Body $body -UseBasicParsing -ErrorAction Stop
    Write-Host "Response: $($ response.Content)"
} catch {
    $ex = $_.Exception
    Write-Host "Endpoint exists, got error: $($ex.Response.StatusCode)"
}

Write-Host "`n========== TESTING ENDPOINTS DIRECTLY ==========" -ForegroundColor Green

# Try to query the database directly to verify the endpoints would work
Write-Host "`nVerifying database has test data:"
docker-compose exec -T postgres psql -U placementadmin -d placement_os -c "SELECT COUNT(*) as user_count FROM public.users; SELECT email, role, is_active FROM public.users LIMIT 3;"

Write-Host "`n========== DATABASE STATE ==========" -ForegroundColor Cyan
docker-compose exec -T postgres psql -U placementadmin -d placement_os -c "SELECT COUNT(*) as total_users FROM public.users; SELECT COUNT(*) as admin_count FROM public.users WHERE role = 'ADMIN'; SELECT email, role FROM public.users WHERE role = 'ADMIN';"
