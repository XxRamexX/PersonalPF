$envPath = Join-Path $PSScriptRoot '..\.env'
if (-not (Test-Path -LiteralPath $envPath)) { throw 'Create server/.env with the admin credentials first.' }
$settings = @{}
Get-Content -LiteralPath $envPath | ForEach-Object {
  if ($_ -match '^\s*([^#=]+)=(.*)$') { $settings[$matches[1].Trim()] = $matches[2].Trim() }
}
if (-not $settings['ADMIN_USERNAME'] -or -not $settings['ADMIN_PASSWORD']) { throw 'Set ADMIN_USERNAME and ADMIN_PASSWORD in server/.env.' }
$login = Invoke-RestMethod -Method Post -Uri 'http://localhost:5000/api/auth/login' -ContentType 'application/json' -Body (@{username=$settings['ADMIN_USERNAME']; password=$settings['ADMIN_PASSWORD']} | ConvertTo-Json)
$token = $login.token
Write-Output "Token: $token"
$headers = @{ Authorization = "Bearer $token" }
Invoke-RestMethod -Uri 'http://localhost:5000/api/profile/picture' -Method Post -Headers $headers -Form @{ file = Get-Item '.\uploads\1779824368080-892802119.jpg' }
Write-Output 'Uploaded picture'
Invoke-RestMethod -Uri 'http://localhost:5000/api/profile/cv' -Method Post -Headers $headers -Form @{ file = Get-Item '.\uploads\1779824149713-386522590.pdf' }
Write-Output 'Uploaded CV'
Invoke-RestMethod -Uri 'http://localhost:5000/api/profile' | ConvertTo-Json -Depth 5
