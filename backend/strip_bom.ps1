$dir = "c:\Users\ganes\OneDrive\Desktop\Placement spring\backend\src\main\java\com\placementos\api\controller"
$extensions = "*.java"

Get-ChildItem -Path $dir -Filter $extensions -Recurse | ForEach-Object {
    $path = $_.FullName
    Write-Host "Checking $path for BOM..."
    
    # Read bytes to check for BOM
    $bytes = [System.IO.File]::ReadAllBytes($path)
    if ($bytes.Length -ge 3 -and $bytes[0] -eq 0xEF -and $bytes[1] -eq 0xBB -and $bytes[2] -eq 0xBF) {
        Write-Host "Found BOM in $path. Stripping..."
        
        # Read content with effective encoding (it matches BOM automatically)
        $content = [System.IO.File]::ReadAllText($path)
        
        # Write back with UTF8 NO BOM
        $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
        [System.IO.File]::WriteAllText($path, $content, $utf8NoBom)
        
        Write-Host "Stripped BOM from $path"
    }
    else {
        Write-Host "No BOM found in $path"
    }
}
