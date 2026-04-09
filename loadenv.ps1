param(
    [string]$projectName
)

if ($projectName) {
    node "$PSScriptRoot\env_loader\cli.js" load ps1 $projectName | Invoke-Expression
} else {
    node "$PSScriptRoot\env_loader\cli.js" load ps1 | Invoke-Expression
}
