Add-Type -AssemblyName System.Drawing

$projectRoot = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..')).Path
$outputPath = Join-Path $projectRoot 'certificate-preview.png'
$capyPath = Join-Path $projectRoot 'public\assets\capy-pose-wave.png'
$bitmap = [Drawing.Bitmap]::new(1400, 900)
$graphics = [Drawing.Graphics]::FromImage($bitmap)
$graphics.SmoothingMode = [Drawing.Drawing2D.SmoothingMode]::AntiAlias
$graphics.TextRenderingHint = [Drawing.Text.TextRenderingHint]::AntiAliasGridFit
$graphics.Clear([Drawing.Color]::FromArgb(244, 229, 190))

$paper = [Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(255, 253, 245))
$gold = [Drawing.Pen]::new([Drawing.Color]::FromArgb(184, 141, 74), 10)
$goldInner = [Drawing.Pen]::new([Drawing.Color]::FromArgb(217, 189, 121), 3)
$graphics.FillRectangle($paper, 42, 42, 1316, 816)
$graphics.DrawRectangle($gold, 47, 47, 1306, 806)
$graphics.DrawRectangle($goldInner, 72, 72, 1256, 756)
$greenBorder = [Drawing.Pen]::new([Drawing.Color]::FromArgb(49, 90, 70), 5)
$graphics.DrawRectangle($greenBorder, 86, 86, 1228, 728)

function Draw-CenteredText($text, $font, $brush, $y, $height) {
  $format = [Drawing.StringFormat]::new()
  $format.Alignment = [Drawing.StringAlignment]::Center
  $format.LineAlignment = [Drawing.StringAlignment]::Center
  $graphics.DrawString($text, $font, $brush, [Drawing.RectangleF]::new(90, $y, 1220, $height), $format)
  $format.Dispose()
}

$green = [Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(49, 90, 70))
$red = [Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(180, 69, 63))
$brown = [Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(111, 82, 51))
$darkGold = [Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(143, 94, 36))
$lightGold = [Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(248, 211, 109))
$sealBrush = [Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(184, 69, 63))
$graphics.FillEllipse($sealBrush, 654, 88, 92, 92)
Draw-CenteredText '★' ([Drawing.Font]::new('Microsoft JhengHei', 38, [Drawing.FontStyle]::Bold)) $lightGold 92 80
$graphics.DrawString('❄', [Drawing.Font]::new('Microsoft JhengHei', 60), [Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(176, 210, 221)), 115, 110)
$graphics.DrawString('❄', [Drawing.Font]::new('Microsoft JhengHei', 48), [Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(176, 210, 221)), 1190, 125)
Draw-CenteredText '★　✦　★　✦　★' ([Drawing.Font]::new('Microsoft JhengHei', 16, [Drawing.FontStyle]::Bold)) $darkGold 178 30
$ribbonBrush = [Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(49, 90, 70))
$graphics.FillRectangle($ribbonBrush, 555, 205, 290, 38)
Draw-CenteredText '聖誕數學勇者' ([Drawing.Font]::new('Microsoft JhengHei', 14, [Drawing.FontStyle]::Bold)) $paper 205 38
Draw-CenteredText '圓圓村聖誕數學學院' ([Drawing.Font]::new('Microsoft JhengHei', 17, [Drawing.FontStyle]::Bold)) $darkGold 248 34
Draw-CenteredText '數學闖關學習證書' ([Drawing.Font]::new('Microsoft JhengHei', 42, [Drawing.FontStyle]::Bold)) $green 278 75
Draw-CenteredText '茲證明　學生姓名　同學' ([Drawing.Font]::new('Microsoft JhengHei', 24, [Drawing.FontStyle]::Regular)) $brown 365 55
$graphics.DrawLine([Drawing.Pen]::new([Drawing.Color]::FromArgb(143, 94, 36), 2), 585, 412, 815, 412)
Draw-CenteredText '已完成《卡皮巴拉數學敲敲樂》三大關卡，並通過錯題訂正考驗。' ([Drawing.Font]::new('Microsoft JhengHei', 18)) $brown 420 45

$skillFill = [Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(251, 241, 216))
$skillPen = [Drawing.Pen]::new([Drawing.Color]::FromArgb(217, 189, 121), 2)
$skills = @('圓周長與圓面積', '弧長與扇形面積', '扇形周長與綜合應用')
for ($i = 0; $i -lt 3; $i++) {
  $x = 160 + ($i * 370)
  $graphics.FillRectangle($skillFill, $x, 485, 330, 72)
  $graphics.DrawRectangle($skillPen, $x, 485, 330, 72)
  $format = [Drawing.StringFormat]::new(); $format.Alignment = 'Center'; $format.LineAlignment = 'Center'
  $graphics.DrawString("$($i + 1)　$($skills[$i])", [Drawing.Font]::new('Microsoft JhengHei', 16, [Drawing.FontStyle]::Bold), $green, [Drawing.RectangleF]::new($x, 485, 330, 72), $format)
  $format.Dispose()
}

Draw-CenteredText '達成標準：三關皆以熟練或挑戰模式過關，且錯題連續答對兩次、全部完成訂正。' ([Drawing.Font]::new('Microsoft JhengHei', 14)) $brown 580 45
Draw-CenteredText '完成日期：2026年11月13日　　　　　　　　　證書編號：CM-20261113-123' ([Drawing.Font]::new('Microsoft JhengHei', 14, [Drawing.FontStyle]::Bold)) $darkGold 720 45

if (Test-Path -LiteralPath $capyPath) {
  $capy = [Drawing.Image]::FromFile($capyPath)
  $graphics.DrawImage($capy, 635, 610, 130, 130)
  $capy.Dispose()
}

$bitmap.Save($outputPath, [Drawing.Imaging.ImageFormat]::Png)
$graphics.Dispose(); $bitmap.Dispose()
Write-Output $outputPath
