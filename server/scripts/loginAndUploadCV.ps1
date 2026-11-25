$envPath = Join-Path $PSScriptRoot '..\.env'
if (-not (Test-Path -LiteralPath $envPath)) { throw 'Create server/.env with the admin credentials first.' }
$settings = @{}
Get-Content -LiteralPath $envPath | ForEach-Object {
  if ($_ -match '^\s*([^#=]+)=(.*)$') { $settings[$matches[1].Trim()] = $matches[2].Trim() }
}
if (-not $settings['ADMIN_USERNAME'] -or -not $settings['ADMIN_PASSWORD']) { throw 'Set ADMIN_USERNAME and ADMIN_PASSWORD in server/.env.' }
$body = @{ username = $settings['ADMIN_USERNAME']; password = $settings['ADMIN_PASSWORD'] } | ConvertTo-Json -Compress
$resp = curl.exe -s -X POST "http://localhost:5000/api/auth/login" -H "Content-Type: application/json" -d $body | ConvertFrom-Json
$token = $resp.token
Write-Output "Token: $token"
$header = "Authorization: Bearer $token"
# Upload CV
curl.exe -v -X POST "http://localhost:5000/api/profile/cv" -H $header -F "pdf=@uploads/1779824149713-386522590.pdf"
