# rinominaPDF - genera l'icona: resources\icons\win\icon.ico (installer ed eseguibile) e i PNG in resources\icons\png.
# Stesso metodo di callApi e degli altri prodotti teo.place: System.Drawing, ICO multi-risoluzione con payload PNG.
# Il disegno e' quello della linea (quadrato arrotondato con gradiente + segno bianco); cambiano i colori e il segno.
# Uso: powershell -ExecutionPolicy Bypass -File .\gen-icon.ps1

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
Add-Type -AssemblyName System.Drawing

$colA = [System.Drawing.Color]::FromArgb(255, 21, 128, 61)
$colB = [System.Drawing.Color]::FromArgb(255, 16, 185, 129)

$res = Join-Path $PSScriptRoot "resources\icons"
$winDir = Join-Path $res "win"
$pngDir = Join-Path $res "png"
New-Item -ItemType Directory -Force $winDir, $pngDir | Out-Null

function New-Mark([int]$size) {
  $bmp = New-Object System.Drawing.Bitmap($size, $size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.Clear([System.Drawing.Color]::Transparent)
  $s = $size / 256.0

  $r = [int](56 * $s); $d = $r * 2
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $path.AddArc(0, 0, $d, $d, 180, 90)
  $path.AddArc($size - $d, 0, $d, $d, 270, 90)
  $path.AddArc($size - $d, $size - $d, $d, $d, 0, 90)
  $path.AddArc(0, $size - $d, $d, $d, 90, 90)
  $path.CloseFigure()
  $rect = New-Object System.Drawing.RectangleF(0, 0, $size, $size)
  $brush = New-Object System.Drawing.Drawing2D.LinearGradientBrush($rect, $colA, $colB,
      [System.Drawing.Drawing2D.LinearGradientMode]::ForwardDiagonal)
  $g.FillPath($brush, $path)

  # Un velo di luce sulla meta' alta, dentro il quadrato
  $g.SetClip($path)
  $gloss = New-Object System.Drawing.Drawing2D.LinearGradientBrush((New-Object System.Drawing.RectangleF(0, 0, $size, ($size * 0.55))),
      [System.Drawing.Color]::FromArgb(70, 255, 255, 255), [System.Drawing.Color]::FromArgb(0, 255, 255, 255),
      [System.Drawing.Drawing2D.LinearGradientMode]::Vertical)
  $gloss.WrapMode = [System.Drawing.Drawing2D.WrapMode]::TileFlipXY
  $g.FillRectangle($gloss, 0, 0, $size, [single]([math]::Floor($size * 0.55)))
  $g.ResetClip()

  function P([double]$x, [double]$y) { New-Object System.Drawing.PointF([single]($x * $s), [single]($y * $s)) }

  # Il segno del prodotto: un foglio con l'angolo piegato, il barcode letto da un laser, il PDF in un'etichetta
  $foglio = [System.Drawing.PointF[]]@((P 58 34), (P 160 34), (P 198 72), (P 198 222), (P 58 222))
  $ombra = [System.Drawing.PointF[]]@((P 58 42), (P 160 42), (P 198 80), (P 198 230), (P 58 230))
  $g.FillPolygon((New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(60, 0, 40, 20))), $ombra)
  $g.FillPolygon((New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)), $foglio)
  $piega = [System.Drawing.PointF[]]@((P 160 34), (P 160 72), (P 198 72))
  $g.FillPolygon((New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 196, 232, 214))), $piega)

  $riga = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 206, 222, 214))
  $g.FillRectangle($riga, [single](78 * $s), [single](56 * $s), [single](62 * $s), [single](7 * $s))
  $g.FillRectangle($riga, [single](78 * $s), [single](72 * $s), [single](44 * $s), [single](7 * $s))

  $ink = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 13, 99, 58))
  foreach ($b in @(@(78, 7), @(91, 3), @(98, 10), @(113, 3), @(120, 6), @(131, 3), @(138, 10), @(153, 3), @(160, 6), @(170, 4))) {
    $g.FillRectangle($ink, [single]($b[0] * $s), [single](94 * $s), [single]($b[1] * $s), [single](78 * $s))
  }

  # il laser: una striscia arancio con un alone
  $alone = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(70, 251, 146, 60))
  $laser = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(245, 249, 115, 22))
  $g.FillRectangle($alone, [single](46 * $s), [single](124 * $s), [single](164 * $s), [single](22 * $s))
  $g.FillRectangle($laser, [single](46 * $s), [single](131 * $s), [single](164 * $s), [single](8 * $s))

  # l'etichetta PDF
  $rb = [int](14 * $s); $db = $rb * 2
  $bx = [single](122 * $s); $by = [single](176 * $s); $bw2 = [single](96 * $s); $bh = [single](52 * $s)
  $pb = New-Object System.Drawing.Drawing2D.GraphicsPath
  $pb.AddArc($bx, $by, $db, $db, 180, 90)
  $pb.AddArc($bx + $bw2 - $db, $by, $db, $db, 270, 90)
  $pb.AddArc($bx + $bw2 - $db, $by + $bh - $db, $db, $db, 0, 90)
  $pb.AddArc($bx, $by + $bh - $db, $db, $db, 90, 90)
  $pb.CloseFigure()
  $g.FillPath((New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 220, 38, 38))), $pb)
  if ($size -ge 48) {
    $font = New-Object System.Drawing.Font("Segoe UI", [single](30 * $s), [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $sf = New-Object System.Drawing.StringFormat
    $sf.Alignment = [System.Drawing.StringAlignment]::Center; $sf.LineAlignment = [System.Drawing.StringAlignment]::Center
    $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
    $g.DrawString("PDF", $font, [System.Drawing.Brushes]::White, (New-Object System.Drawing.RectangleF($bx, $by, $bw2, $bh)), $sf)
  }

  $g.Dispose()
  return $bmp
}

foreach ($sz in @(16, 32, 48, 64, 128, 256, 512, 1024)) {
  $b = New-Mark $sz
  $b.Save((Join-Path $pngDir ("{0}x{0}.png" -f $sz)), [System.Drawing.Imaging.ImageFormat]::Png)
  $b.Dispose()
}

$sizes = @(16, 24, 32, 48, 64, 128, 256)
$pngs = @()
foreach ($sz in $sizes) {
  $b = New-Mark $sz
  $ms = New-Object System.IO.MemoryStream
  $b.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
  $pngs += ,($ms.ToArray())
  $ms.Dispose(); $b.Dispose()
}
$out = New-Object System.IO.MemoryStream
$bw = New-Object System.IO.BinaryWriter($out)
$bw.Write([uint16]0); $bw.Write([uint16]1); $bw.Write([uint16]$sizes.Count)
$offset = 6 + 16 * $sizes.Count
for ($i = 0; $i -lt $sizes.Count; $i++) {
  $sz = $sizes[$i]
  $bw.Write([byte]$(if ($sz -ge 256) { 0 } else { $sz }))
  $bw.Write([byte]$(if ($sz -ge 256) { 0 } else { $sz }))
  $bw.Write([byte]0); $bw.Write([byte]0)
  $bw.Write([uint16]1); $bw.Write([uint16]32)
  $bw.Write([uint32]$pngs[$i].Length); $bw.Write([uint32]$offset)
  $offset += $pngs[$i].Length
}
foreach ($p in $pngs) { $bw.Write($p) }
$bw.Flush()
$ico = Join-Path $winDir "icon.ico"
[System.IO.File]::WriteAllBytes($ico, $out.ToArray())
$bw.Dispose()

$test = New-Object System.Drawing.Icon($ico)
Write-Output ("icon.ico creata: {0}x{1}" -f $test.Width, $test.Height)
$test.Dispose()
