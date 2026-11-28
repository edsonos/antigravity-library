param([Parameter(Mandatory=$true)][string]$ImagePath, [int]$MaxEdge=320)
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)
Add-Type -AssemblyName System.Drawing
$src = $null; $dest = $null; $g = $null; $ms = $null
try {
  $src = [System.Drawing.Image]::FromFile($ImagePath)
  if ($src.Width -gt 16000 -or $src.Height -gt 16000 -or ([long]$src.Width * $src.Height) -gt 50000000) { throw 'Image too large' }
  $ratio = [Math]::Min(1.0, $MaxEdge / [double][Math]::Max($src.Width,$src.Height))
  $w = [Math]::Max(1,[int]($src.Width*$ratio)); $h = [Math]::Max(1,[int]($src.Height*$ratio))
  $dest = [System.Drawing.Bitmap]::new($w,$h)
  $g = [System.Drawing.Graphics]::FromImage($dest)
  $g.Clear([System.Drawing.Color]::White)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.DrawImage($src,0,0,$w,$h)
  $ms = New-Object System.IO.MemoryStream
  $dest.Save($ms,[System.Drawing.Imaging.ImageFormat]::Jpeg)
  [Console]::WriteLine([Convert]::ToBase64String($ms.ToArray()))
} finally {
  if ($g) { $g.Dispose() }; if ($dest) { $dest.Dispose() }; if ($src) { $src.Dispose() }; if ($ms) { $ms.Dispose() }
}
