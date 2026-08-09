$ErrorActionPreference = 'Stop'

$repositoryRoot = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $repositoryRoot

$candidateFiles = @(
  git ls-files --cached --others --exclude-standard |
    Where-Object { $_ -and (Test-Path -LiteralPath $_ -PathType Leaf) }
)

if ($LASTEXITCODE -ne 0) {
  throw 'No se pudo obtener la lista de archivos de Git.'
}

$sensitiveNamePattern = [regex]::new(
  '(?i)(^|/)(\.env($|\.)|google-services\.json$|GoogleService-Info\.plist$|.*service[-_]?account.*\.json$|serviceAccountKey\.json$|.*firebase-adminsdk.*\.json$|client_secret.*\.json$|credentials.*\.json$|.*\.(jks|keystore|p12|pfx|pem|key|mobileprovision|apk|aab)$)'
)

$contentPatterns = @(
  @{
    Name = 'clave privada'
    Regex = [regex]::new('-----BEGIN (RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----')
  },
  @{
    Name = 'cuenta de servicio de Google'
    Regex = [regex]::new('"type"\s*:\s*"service_account"')
  },
  @{
    Name = 'token de GitHub'
    Regex = [regex]::new('(gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{50,})')
  },
  @{
    Name = 'credencial de AWS'
    Regex = [regex]::new('(AKIA|ASIA)[0-9A-Z]{16}')
  },
  @{
    Name = 'token de Slack'
    Regex = [regex]::new('xox[baprs]-[A-Za-z0-9-]{10,}')
  },
  @{
    Name = 'clave de OpenAI'
    Regex = [regex]::new('sk-(proj-)?[A-Za-z0-9_-]{20,}')
  },
  @{
    Name = 'clave privada de Stripe'
    Regex = [regex]::new('(sk|rk)_(live|test)_[0-9A-Za-z]{16,}')
  },
  @{
    Name = 'token de depuracion de App Check'
    Regex = [regex]::new('FIREBASE_APPCHECK_DEBUG_TOKEN\s*=\s*["''][^"'']+["'']')
  }
)

$googleApiKeyPattern = [regex]::new('AIza[0-9A-Za-z_-]{30,}')
$firebaseEnvironmentPattern = [regex]::new(
  '(?i)^src/environments/environment(\.prod)?\.ts$'
)
$textExtensions = @(
  '.c', '.cc', '.cpp', '.css', '.gradle', '.h', '.html', '.java', '.js',
  '.json', '.jsx', '.kt', '.md', '.mjs', '.properties', '.ps1', '.scss',
  '.sh', '.ts', '.tsx', '.txt', '.xml', '.yaml', '.yml'
)
$findings = [System.Collections.Generic.List[string]]::new()

foreach ($file in $candidateFiles) {
  $normalizedFile = $file.Replace('\', '/')

  if ($sensitiveNamePattern.IsMatch($normalizedFile)) {
    $findings.Add("Nombre sensible: $normalizedFile")
    continue
  }

  $extension = [System.IO.Path]::GetExtension($file).ToLowerInvariant()
  if ($textExtensions -notcontains $extension) {
    continue
  }

  try {
    $content = [System.IO.File]::ReadAllText(
      (Resolve-Path -LiteralPath $file)
    )
  } catch {
    $findings.Add("No se pudo revisar: $normalizedFile")
    continue
  }

  foreach ($pattern in $contentPatterns) {
    if ($pattern.Regex.IsMatch($content)) {
      $findings.Add("$($pattern.Name): $normalizedFile")
    }
  }

  if (
    $googleApiKeyPattern.IsMatch($content) -and
    -not $firebaseEnvironmentPattern.IsMatch($normalizedFile)
  ) {
    $findings.Add("Clave de API de Google fuera de la configuracion Firebase permitida: $normalizedFile")
  }
}

if ($findings.Count -gt 0) {
  Write-Error (
    "La revision de seguridad encontro archivos que no deben subirse:`n- " +
    (($findings | Sort-Object -Unique) -join "`n- ")
  )
}

Write-Host "Revision de seguridad correcta: $($candidateFiles.Count) archivos candidatos, sin secretos detectados."
