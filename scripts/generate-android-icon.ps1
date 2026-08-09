param(
    [Parameter(Mandatory = $true)]
    [string]$SourcePath,

    [string]$ProjectRoot = (Split-Path -Parent $PSScriptRoot)
)

$ErrorActionPreference = 'Stop'

Add-Type -AssemblyName System.Drawing

function New-RoundedRectanglePath {
    param(
        [System.Drawing.RectangleF]$Bounds,
        [float]$Radius
    )

    $diameter = $Radius * 2
    $path = [System.Drawing.Drawing2D.GraphicsPath]::new()
    $path.AddArc($Bounds.X, $Bounds.Y, $diameter, $diameter, 180, 90)
    $path.AddArc($Bounds.Right - $diameter, $Bounds.Y, $diameter, $diameter, 270, 90)
    $path.AddArc($Bounds.Right - $diameter, $Bounds.Bottom - $diameter, $diameter, $diameter, 0, 90)
    $path.AddArc($Bounds.X, $Bounds.Bottom - $diameter, $diameter, $diameter, 90, 90)
    $path.CloseFigure()
    return $path
}

function New-IconBitmap {
    param(
        [System.Drawing.Image]$Source,
        [int]$Size,
        [double]$ContentScale
    )

    $supersampling = 4
    $workingSize = $Size * $supersampling
    $contentSize = [int][Math]::Round($workingSize * $ContentScale)
    $contentOffset = [int][Math]::Round(($workingSize - $contentSize) / 2)
    $contentBounds = [System.Drawing.RectangleF]::new(
        $contentOffset,
        $contentOffset,
        $contentSize,
        $contentSize
    )

    $workingBitmap = [System.Drawing.Bitmap]::new(
        $workingSize,
        $workingSize,
        [System.Drawing.Imaging.PixelFormat]::Format32bppArgb
    )
    $workingGraphics = [System.Drawing.Graphics]::FromImage($workingBitmap)
    $clipPath = New-RoundedRectanglePath `
        -Bounds $contentBounds `
        -Radius ([float]($contentSize * 0.2))

    try {
        $workingGraphics.Clear([System.Drawing.Color]::Transparent)
        $workingGraphics.CompositingMode = [System.Drawing.Drawing2D.CompositingMode]::SourceCopy
        $workingGraphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
        $workingGraphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $workingGraphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
        $workingGraphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
        $workingGraphics.SetClip($clipPath)
        $workingGraphics.DrawImage($Source, $contentBounds)
    }
    finally {
        $clipPath.Dispose()
        $workingGraphics.Dispose()
    }

    $result = [System.Drawing.Bitmap]::new(
        $Size,
        $Size,
        [System.Drawing.Imaging.PixelFormat]::Format32bppArgb
    )
    $resultGraphics = [System.Drawing.Graphics]::FromImage($result)

    try {
        $resultGraphics.Clear([System.Drawing.Color]::Transparent)
        $resultGraphics.CompositingMode = [System.Drawing.Drawing2D.CompositingMode]::SourceCopy
        $resultGraphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
        $resultGraphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $resultGraphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
        $resultGraphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
        $resultGraphics.DrawImage(
            $workingBitmap,
            [System.Drawing.Rectangle]::new(0, 0, $Size, $Size)
        )
    }
    finally {
        $resultGraphics.Dispose()
        $workingBitmap.Dispose()
    }

    return $result
}

function Save-IconBitmap {
    param(
        [System.Drawing.Image]$Source,
        [int]$Size,
        [double]$ContentScale,
        [string]$Destination
    )

    $directory = Split-Path -Parent $Destination
    New-Item -ItemType Directory -Path $directory -Force | Out-Null

    $bitmap = New-IconBitmap `
        -Source $Source `
        -Size $Size `
        -ContentScale $ContentScale

    try {
        $bitmap.Save($Destination, [System.Drawing.Imaging.ImageFormat]::Png)
    }
    finally {
        $bitmap.Dispose()
    }
}

function Save-SplashBitmap {
    param(
        [System.Drawing.Image]$Source,
        [int]$Width,
        [int]$Height,
        [string]$Destination
    )

    $bitmap = [System.Drawing.Bitmap]::new(
        $Width,
        $Height,
        [System.Drawing.Imaging.PixelFormat]::Format32bppArgb
    )
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    $iconSize = [int][Math]::Round([Math]::Min($Width, $Height) * 0.3)
    $iconX = [int][Math]::Round(($Width - $iconSize) / 2)
    $iconY = [int][Math]::Round(($Height - $iconSize) / 2)

    try {
        $graphics.Clear([System.Drawing.ColorTranslator]::FromHtml('#FFF9F3'))
        $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
        $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
        $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
        $graphics.DrawImage(
            $Source,
            [System.Drawing.Rectangle]::new($iconX, $iconY, $iconSize, $iconSize)
        )
        $bitmap.Save($Destination, [System.Drawing.Imaging.ImageFormat]::Png)
    }
    finally {
        $graphics.Dispose()
        $bitmap.Dispose()
    }
}

$resolvedSource = (Resolve-Path -LiteralPath $SourcePath).Path
$resourcesRoot = Join-Path $ProjectRoot 'resources'
$androidResources = Join-Path $ProjectRoot 'android\app\src\main\res'
$sourceImage = [System.Drawing.Image]::FromFile($resolvedSource)

try {
    if ($sourceImage.Width -ne $sourceImage.Height) {
        throw 'El icono fuente debe ser cuadrado.'
    }

    if ($sourceImage.Width -lt 1024) {
        throw 'El icono fuente debe medir al menos 1024 x 1024 px.'
    }

    New-Item -ItemType Directory -Path $resourcesRoot -Force | Out-Null
    Copy-Item -LiteralPath $resolvedSource -Destination (Join-Path $resourcesRoot 'icon-source.png') -Force
    Save-IconBitmap `
        -Source $sourceImage `
        -Size 1024 `
        -ContentScale 1 `
        -Destination (Join-Path $resourcesRoot 'icon.png')

    $legacySizes = [ordered]@{
        'mipmap-mdpi' = 48
        'mipmap-hdpi' = 72
        'mipmap-xhdpi' = 96
        'mipmap-xxhdpi' = 144
        'mipmap-xxxhdpi' = 192
    }

    $foregroundSizes = [ordered]@{
        'mipmap-mdpi' = 108
        'mipmap-hdpi' = 162
        'mipmap-xhdpi' = 216
        'mipmap-xxhdpi' = 324
        'mipmap-xxxhdpi' = 432
    }

    foreach ($density in $legacySizes.Keys) {
        $densityDirectory = Join-Path $androidResources $density
        Save-IconBitmap `
            -Source $sourceImage `
            -Size $legacySizes[$density] `
            -ContentScale 1 `
            -Destination (Join-Path $densityDirectory 'ic_launcher.png')
        Save-IconBitmap `
            -Source $sourceImage `
            -Size $legacySizes[$density] `
            -ContentScale 1 `
            -Destination (Join-Path $densityDirectory 'ic_launcher_round.png')
    }

    foreach ($density in $foregroundSizes.Keys) {
        $densityDirectory = Join-Path $androidResources $density
        Save-IconBitmap `
            -Source $sourceImage `
            -Size $foregroundSizes[$density] `
            -ContentScale (2 / 3) `
            -Destination (Join-Path $densityDirectory 'ic_launcher_foreground.png')
    }

    $cleanSplashSource = New-IconBitmap `
        -Source $sourceImage `
        -Size 1024 `
        -ContentScale 1

    try {
        Get-ChildItem -LiteralPath $androidResources -Recurse -File -Filter 'splash.png' |
            ForEach-Object {
                $existingSplash = [System.Drawing.Image]::FromFile($_.FullName)
                try {
                    $splashWidth = $existingSplash.Width
                    $splashHeight = $existingSplash.Height
                }
                finally {
                    $existingSplash.Dispose()
                }

                Save-SplashBitmap `
                    -Source $cleanSplashSource `
                    -Width $splashWidth `
                    -Height $splashHeight `
                    -Destination $_.FullName
            }
    }
    finally {
        $cleanSplashSource.Dispose()
    }
}
finally {
    $sourceImage.Dispose()
}

Write-Output 'Iconos Android generados correctamente.'
