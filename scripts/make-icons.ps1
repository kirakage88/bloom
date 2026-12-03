# Draws the Bloom bunny icon (same shapes as public/icon.svg) into PNG files with GDI+.
# Run: powershell -File scripts/make-icons.ps1
Add-Type -AssemblyName System.Drawing
function C($hex) { [System.Drawing.ColorTranslator]::FromHtml($hex) }
function Make($size, $path) {
  $bmp = New-Object System.Drawing.Bitmap $size, $size
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = 'AntiAlias'
  $g.Clear((C '#F4A6C6'))
  $u = $size / 100.0
  # icon.svg group: translate(10 12) scale(0.8)
  $px = { param($v) ($v * 0.8 + 10) * $u }
  $py = { param($v) ($v * 0.8 + 12) * $u }
  $sw = 3 * 0.8 * $u
  $ink = New-Object System.Drawing.Pen (C '#2B3A6B'), $sw
  $ink.LineJoin = 'Round'; $ink.StartCap = 'Round'; $ink.EndCap = 'Round'
  $cream = New-Object System.Drawing.SolidBrush (C '#FFF4F8')
  $pink = New-Object System.Drawing.SolidBrush (C '#F4A6C6')
  $dark = New-Object System.Drawing.SolidBrush (C '#2B3A6B')
  function El($cx, $cy, $rx, $ry, $fill, $pen) {
    $x = (& $px ($cx - $rx)); $y = (& $py ($cy - $ry)); $w = $rx * 1.6 * $u; $h = $ry * 1.6 * $u
    $g.FillEllipse($fill, $x, $y, $w, $h)
    if ($pen) { $g.DrawEllipse($pen, $x, $y, $w, $h) }
  }
  El 34 22 9 20 $cream $ink; El 66 22 9 20 $cream $ink
  El 34 24 4 12 $pink $null; El 66 24 4 12 $pink $null
  El 50 62 36 30 $cream $ink
  El 38 58 4 4 $dark $null; El 62 58 4 4 $dark $null
  El 30 68 6 4 $pink $null; El 70 68 6 4 $pink $null
  $x0 = & $px 45; $x1 = & $px 50; $x2 = & $px 55; $y0 = & $py 68; $y1 = & $py 74
  # Quadratic M45 68 Q50 74 55 68 as a cubic.
  $cy = $y0 + ($y1 - $y0) * 2 / 3
  $g.DrawBezier($ink, $x0, $y0, $x0 + ($x1 - $x0) * 2 / 3, $cy, $x2 - ($x2 - $x1) * 2 / 3, $cy, $x2, $y0)
  $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
}
$out = Join-Path $PSScriptRoot '..\public'
Make 180 (Join-Path $out 'apple-touch-icon.png')
Make 192 (Join-Path $out 'icon-192.png')
Make 512 (Join-Path $out 'icon-512.png')
