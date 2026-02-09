$files = @(
    "UserController.java",
    "StudentProfileController.java",
    "SuperAdminController.java",
    "ModeratorManagementController.java",
    "ModeratorController.java",
    "JobController.java",
    "DepartmentController.java",
    "CompanyController.java",
    "CollegeManagementController.java",
    "AuthenticationController.java",
    "ApplicationReviewController.java",
    "ApplicationController.java",
    "AdminSettingsController.java",
    "AdminController.java"
)
$dir = "c:\Users\ganes\OneDrive\Desktop\Placement spring\backend\src\main\java\com\placementos\api\controller"

foreach ($file in $files) {
    $path = Join-Path $dir $file
    if (Test-Path $path) {
        $content = Get-Content $path -Raw -Encoding UTF8
        
        # Check if already patched to avoid duplicates if run multiple times
        if ($content -match "private static final Logger log") {
            Write-Host "Skipping $file - already has manual logger"
            continue
        }

        if ($content -match "@Slf4j") {
            Write-Host "Patching $file..."
            
            # 1. Comment out @Slf4j
            $content = $content.Replace("@Slf4j", "// @Slf4j")
            
            # 2. Add Imports (after package declaration)
            if ($content -notmatch "import org.slf4j.Logger;") {
                 $content = $content -replace "(package .*?;)", "`$1`r`n`r`nimport org.slf4j.Logger;`r`nimport org.slf4j.LoggerFactory;"
            }

            # 3. Add Logger Field
            # Finding the class name from the file content
            if ($content -match "public class\s+(\w+)") {
                $className = $matches[1]
                $loggerDef = "`r`n    private static final Logger log = LoggerFactory.getLogger($className.class);"
                
                # Insert after "public class ClassName ... {"
                # We search for the opening brace of the class
                if ($content -match "public class $className\b[^{]*?\{") {
                     $matchStr = $matches[0]
                     # Escape special chars for replace
                     $escapedMatch = [Regex]::Escape($matchStr)
                     $content = $content -replace "$escapedMatch", "$matchStr$loggerDef"
                }
            }
            
            Set-Content $path $content -Encoding UTF8
            Write-Host "Successfully patched $file"
        } else {
             Write-Host "Skipping $file - no @Slf4j found"
        }
    } else {
        Write-Host "File not found: $path"
    }
}
