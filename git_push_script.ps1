$env:Path = 'C:\Program Files\Git\cmd;' + $env:Path
Set-Location 'C:\Users\HP\Desktop\movie'
Write-Host "Using git:"; git --version
Write-Host "Git status:"; git status --porcelain --branch
Write-Host "Adding changes..."; git add .
try {
    git commit -m 'Refactor: amélioration fallback TMDB, README et diagramme Mermaid'
} catch {
    Write-Host '[commit skipped or no changes]'
}
Write-Host "Creating branch..."; git checkout -B feature/recommandations-als
try {
    Write-Host "Pushing branch..."; git push -u origin feature/recommandations-als
} catch {
    Write-Host '[push failed: check remote/auth]'
}