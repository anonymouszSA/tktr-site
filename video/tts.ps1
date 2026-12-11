# Gera as falas da locução com a voz OneCore "Daniel" (pt-BR), uma por arquivo WAV.
param([string]$OutDir = "$PSScriptRoot\build\voz", [string]$Voice = 'Daniel')
$ErrorActionPreference = 'Stop'
New-Item -ItemType Directory -Force $OutDir | Out-Null
Add-Type -AssemblyName System.Runtime.WindowsRuntime
[void][Windows.Media.SpeechSynthesis.SpeechSynthesizer, Windows.Media.SpeechSynthesis, ContentType = WindowsRuntime]
[void][Windows.Storage.Streams.DataReader, Windows.Storage.Streams, ContentType = WindowsRuntime]
$asTask = [System.WindowsRuntimeSystemExtensions].GetMethods() | ? { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' } | Select -First 1
function Wait-Op($op, [Type]$t) { $task = $asTask.MakeGenericMethod($t).Invoke($null, @($op)); $task.Wait(); $task.Result }

$s = New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
$s.Voice = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices | ? { $_.DisplayName -like "*$Voice*" } | Select -First 1
# id|velocidade|texto  (texto em UTF-8 vindo do arquivo de falas)
$lines = Get-Content "$PSScriptRoot\falas.txt" -Encoding UTF8 | ? { $_ -and -not $_.StartsWith('#') }
foreach ($l in $lines) {
  $id, $rate, $text = $l -split '\|', 3
  $ssml = "<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='pt-BR'><prosody rate='$rate' pitch='-2st'>$text</prosody></speak>"
  $stream = Wait-Op ($s.SynthesizeSsmlToStreamAsync($ssml)) ([Windows.Media.SpeechSynthesis.SpeechSynthesisStream])
  $reader = New-Object Windows.Storage.Streams.DataReader($stream.GetInputStreamAt(0))
  $n = [uint32]$stream.Size
  [void](Wait-Op ($reader.LoadAsync($n)) ([uint32]))
  $bytes = New-Object byte[] $n; $reader.ReadBytes($bytes)
  [IO.File]::WriteAllBytes("$OutDir\$id.wav", $bytes)
  "$id ok"
}
