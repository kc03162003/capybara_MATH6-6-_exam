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

# Festive bunting turns the certificate into a Christmas victory scene.
$buntingColors = @([Drawing.Color]::FromArgb(184,69,63), [Drawing.Color]::FromArgb(230,184,63), [Drawing.Color]::FromArgb(63,139,103))
$graphics.DrawLine([Drawing.Pen]::new([Drawing.Color]::FromArgb(49,90,70), 4), 150, 82, 1250, 82)
for ($i = 0; $i -lt 9; $i++) {
  $x = 180 + ($i * 128)
  $flag = [Drawing.SolidBrush]::new($buntingColors[$i % 3])
  $graphics.FillPolygon($flag, @([Drawing.Point]::new($x,84), [Drawing.Point]::new($x + 44,84), [Drawing.Point]::new($x + 22,121)))
  $flag.Dispose()
}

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
$graphics.FillEllipse($sealBrush, 654, 112, 92, 92)
Draw-CenteredText '★' ([Drawing.Font]::new('Microsoft JhengHei', 38, [Drawing.FontStyle]::Bold)) $lightGold 116 80
$graphics.DrawString('❄', [Drawing.Font]::new('Microsoft JhengHei', 60), [Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(176, 210, 221)), 115, 110)
$graphics.DrawString('❄', [Drawing.Font]::new('Microsoft JhengHei', 48), [Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(176, 210, 221)), 1190, 125)
Draw-CenteredText '★　✦　★　✦　★' ([Drawing.Font]::new('Microsoft JhengHei', 16, [Drawing.FontStyle]::Bold)) $darkGold 202 30
$ribbonBrush = [Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(49, 90, 70))
$graphics.FillRectangle($ribbonBrush, 525, 229, 350, 38)
Draw-CenteredText '聖誕數學冒險勇者' ([Drawing.Font]::new('Microsoft JhengHei', 14, [Drawing.FontStyle]::Bold)) $paper 229 38
Draw-CenteredText '圓圓村聖誕數學學院' ([Drawing.Font]::new('Microsoft JhengHei', 16, [Drawing.FontStyle]::Bold)) $darkGold 271 30
Draw-CenteredText '勇者冒險過關證書' ([Drawing.Font]::new('Microsoft JhengHei', 38, [Drawing.FontStyle]::Bold)) $green 296 60
Draw-CenteredText '頒發給勇敢的　學生姓名　同學' ([Drawing.Font]::new('Microsoft JhengHei', 21, [Drawing.FontStyle]::Regular)) $brown 352 45
$graphics.DrawLine([Drawing.Pen]::new([Drawing.Color]::FromArgb(143, 94, 36), 2), 570, 394, 830, 394)
Draw-CenteredText '你帶著智慧與勇氣找回三枚聖誕數學徽章，並通過錯題小雪屋的最終考驗！' ([Drawing.Font]::new('Microsoft JhengHei', 15)) $brown 397 36

# Snowy adventure route and its three collected badges.
$routeFill = [Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(226,242,242))
$routePen = [Drawing.Pen]::new([Drawing.Color]::FromArgb(216,182,95), 3)
$graphics.FillRectangle($routeFill, 140, 443, 1120, 132); $graphics.DrawRectangle($routePen, 140, 443, 1120, 132)
Draw-CenteredText '勇者聖誕冒險路線　｜　三枚徽章全部蒐集' ([Drawing.Font]::new('Microsoft JhengHei', 13, [Drawing.FontStyle]::Bold)) $red 449 25
$nodes = @(@(300,'1','圓圓松林','公式之星'), @(700,'2','扇形禮物工坊','計算之星'), @(1100,'3','星光幾何廣場','解題之星'))
$graphics.DrawLine([Drawing.Pen]::new([Drawing.Color]::FromArgb(184,69,63), 4), 330, 510, 1070, 510)
foreach ($node in $nodes) {
  $graphics.FillEllipse($sealBrush, $node[0] - 34, 480, 68, 68)
  $fmt = [Drawing.StringFormat]::new(); $fmt.Alignment = 'Center'; $fmt.LineAlignment = 'Center'
  $graphics.DrawString($node[1], [Drawing.Font]::new('Microsoft JhengHei', 20, [Drawing.FontStyle]::Bold), $paper, [Drawing.RectangleF]::new($node[0] - 34,480,68,68), $fmt)
  $graphics.DrawString($node[2], [Drawing.Font]::new('Microsoft JhengHei', 13, [Drawing.FontStyle]::Bold), $green, [Drawing.RectangleF]::new($node[0] - 125,550,250,24), $fmt)
  $graphics.DrawString($node[3], [Drawing.Font]::new('Microsoft JhengHei', 10, [Drawing.FontStyle]::Bold), $darkGold, [Drawing.RectangleF]::new($node[0] - 80,470,160,20), $fmt)
  $fmt.Dispose()
}

$skillFill = [Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(251, 241, 216))
$skillPen = [Drawing.Pen]::new([Drawing.Color]::FromArgb(217, 189, 121), 2)
$skills = @('公式辨認小勇者', '精準計算冒險家', '勇敢訂正守護者')
for ($i = 0; $i -lt 3; $i++) {
  $x = 160 + ($i * 370)
  $graphics.FillRectangle($skillFill, $x, 598, 330, 64)
  $graphics.DrawRectangle($skillPen, $x, 598, 330, 64)
  $format = [Drawing.StringFormat]::new(); $format.Alignment = 'Center'; $format.LineAlignment = 'Center'
  $graphics.DrawString("★　$($skills[$i])", [Drawing.Font]::new('Microsoft JhengHei', 14, [Drawing.FontStyle]::Bold), $green, [Drawing.RectangleF]::new($x, 598, 330, 64), $format)
  $format.Dispose()
}

Draw-CenteredText '勇者認證標準：三關皆以熟練或挑戰模式過關，並連續答對兩道不同錯題、完成全部訂正。' ([Drawing.Font]::new('Microsoft JhengHei', 12)) $brown 670 32
Draw-CenteredText '完成日期：2026年11月13日　　　　　　　　　勇者證書編號：CM-20261113-123' ([Drawing.Font]::new('Microsoft JhengHei', 13, [Drawing.FontStyle]::Bold)) $darkGold 763 35
Draw-CenteredText '❄　聖誕數學冒險任務完成！　❄' ([Drawing.Font]::new('Microsoft JhengHei', 13, [Drawing.FontStyle]::Bold)) $green 806 30

if (Test-Path -LiteralPath $capyPath) {
  $capy = [Drawing.Image]::FromFile($capyPath)
  $graphics.DrawImage($capy, 640, 687, 120, 105)
  $capy.Dispose()
}

$bitmap.Save($outputPath, [Drawing.Imaging.ImageFormat]::Png)
$graphics.Dispose(); $bitmap.Dispose()
Write-Output $outputPath
