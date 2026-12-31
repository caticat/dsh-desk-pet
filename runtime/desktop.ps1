# Transparent companion. The parent supplies fixed-size PNG frames on stdin only.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName PresentationFramework
$pet = New-Object Windows.Window
$pet.WindowStyle = 'None'
$pet.ResizeMode = 'NoResize'
$pet.AllowsTransparency = $true
$pet.Background = $null
$pet.ShowInTaskbar = $false
$pet.ShowActivated = $false
$pet.Topmost = $true
$pet.Title = 'DSH Companion'
$art = New-Object Windows.Controls.Image
$art.Margin = '2'
$pet.Content = $art
$pet.Add_MouseLeftButtonDown({ if ($_.LeftButton -eq 'Pressed') { $pet.DragMove() } })
$pet.Add_MouseRightButtonUp({ $pet.Close() })
$pet.Add_KeyDown({ if ($_.Key -eq 'Escape') { $pet.Close() } })
$loop = [Windows.Threading.DispatcherFrame]::new()
$pet.Add_Closed({ $loop.Continue = $false })
$reader = [IO.StreamReader]::new([Console]::OpenStandardInput())
$script:pending = $reader.ReadLineAsync()
$script:started = $false
$timer = New-Object Windows.Threading.DispatcherTimer
$timer.Interval = [TimeSpan]::FromMilliseconds(100)
$timer.Add_Tick({
  if (!$script:pending.IsCompleted) { return }
  $line = $script:pending.GetAwaiter().GetResult()
  if ($null -eq $line) { $pet.Close(); $loop.Continue = $false; return }
  $script:pending = $reader.ReadLineAsync()
  $frame = ConvertFrom-Json -InputObject $line
  if (!$frame.image) { $pet.Hide(); return }
  $stream = [IO.MemoryStream]::new([Convert]::FromBase64String($frame.image))
  $bitmap = [Windows.Media.Imaging.BitmapImage]::new()
  $bitmap.BeginInit()
  $bitmap.CacheOption = 'OnLoad'
  $bitmap.StreamSource = $stream
  $bitmap.EndInit()
  $bitmap.Freeze()
  $stream.Dispose()
  $art.Source = $bitmap
  $pet.Width = $pet.Height = $frame.size
  if (!$script:started) {
    $area = [Windows.SystemParameters]::WorkArea
    $pet.Left = $area.Right - $pet.Width - 24
    $pet.Top = $area.Bottom - $pet.Height - 24
    $script:started = $true
  }
  if ($frame.animate -ne $script:animate) {
    $script:animate = $frame.animate
    $move = [Windows.Media.TranslateTransform]::new()
    $art.RenderTransform = $move
    if ($frame.animate) {
      $bob = [Windows.Media.Animation.DoubleAnimation]::new(0,-2,[Windows.Duration]::new([TimeSpan]::FromSeconds(1.6)))
      $bob.AutoReverse = $true
      $bob.RepeatBehavior = 'Forever'
      $move.BeginAnimation([Windows.Media.TranslateTransform]::YProperty,$bob)
    }
  }
  if (!$pet.IsVisible) { $pet.Show(); [Console]::WriteLine('VISIBLE') }
})
$timer.Start()
[Console]::WriteLine('READY')
[Windows.Threading.Dispatcher]::PushFrame($loop)
$timer.Stop()
