$ErrorActionPreference = 'Stop'
$project = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..')).Path
$workspace = (Resolve-Path -LiteralPath (Join-Path $project '../..')).Path
$results = (Resolve-Path -LiteralPath (Join-Path $project 'results')).Path
$archive = Join-Path $results 'obsoleted'

function Resolve-Child([string]$Parent, [string]$Path) {
    $entry = Get-Item -LiteralPath $Path -Force
    if (!$entry.FullName.StartsWith($Parent.TrimEnd('\') + '\', [StringComparison]::OrdinalIgnoreCase) -or
        ($entry.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
        throw "目标必须是普通子路径 $Path"
    }
    return $entry.FullName
}

$retained = 15..20 | ForEach-Object { 'R{0:D2}' -f $_ }
foreach ($round in $retained) {
    $roundPath = Resolve-Child $results (Join-Path $results $round)
    $manifest = Get-Content -LiteralPath (Join-Path $roundPath 'version.json') -Raw | ConvertFrom-Json
    if (!$manifest.complete -or ($round -eq 'R15' -and $manifest.fullyScoredCount -ne 13) -or
        ($round -ne 'R15' -and ($manifest.version -ne $round -or $manifest.reviewed -ne 13 -or !$manifest.calibrationSha256))) {
        throw "$round 尚未完成 13 位角色独立签发"
    }
}

if (!(Test-Path -LiteralPath $archive)) { New-Item -ItemType Directory -Path $archive | Out-Null }
$archive = Resolve-Child $results $archive
$oldBase = Join-Path $results 'R10/_review-base'
$keptBase = Join-Path $results 'R15/_review-base'
$moves = @()
if (Test-Path -LiteralPath $oldBase) {
    if (Test-Path -LiteralPath $keptBase) { throw "保留原生证据目录已存在 $keptBase" }
    $oldParent = Resolve-Child $results (Join-Path $results 'R10')
    $keptParent = Resolve-Child $results (Join-Path $results 'R15')
    $moves += [pscustomobject]@{From = Resolve-Child $oldParent $oldBase; To = Join-Path $keptParent '_review-base'}
}
foreach ($round in (1..14 | ForEach-Object { 'R{0:D2}' -f $_ })) {
    $candidate = Join-Path $results $round
    if (Test-Path -LiteralPath $candidate) {
        $moves += [pscustomobject]@{From = Resolve-Child $results $candidate; To = Join-Path $archive $round}
    }
}

$temp = Join-Path $workspace '.tmp'
if (Test-Path -LiteralPath $temp) {
    $temp = Resolve-Child $workspace $temp
    $intermediate = Join-Path $archive 'regional-intermediates'
    if (!(Test-Path -LiteralPath $intermediate)) { New-Item -ItemType Directory -Path $intermediate | Out-Null }
    $intermediate = Resolve-Child $archive $intermediate
    foreach ($entry in (Get-ChildItem -LiteralPath $temp -Force)) {
        if ($entry.Name -match '^classic-(?:regional-(?:judge$|contact\.py$|landmarks-|r(?:1[6-9]|20)-browser-)|reviewer-baseline-|native-prop-qc\.png$|r16-native-(?:layers\.json|qc\.png)$)') {
            $moves += [pscustomobject]@{From = Resolve-Child $temp $entry.FullName; To = Join-Path $intermediate $entry.Name}
        }
    }
}

foreach ($move in $moves) {
    if (Test-Path -LiteralPath $move.To) { throw "归档目标已存在 $($move.To)" }
}

$journal = Join-Path $archive 'regional-moves.json'
$logged = @()
if (Test-Path -LiteralPath $journal) {
    $journal = Resolve-Child $archive $journal
    $logged = @((Get-Content -LiteralPath $journal -Raw | ConvertFrom-Json).moves)
}
foreach ($move in $moves) {
    Move-Item -LiteralPath $move.From -Destination $move.To
    $null = Resolve-Child $results $move.To
    $logged = @($logged) + $move
    [ordered]@{retained = @($retained); moves = $logged} | ConvertTo-Json -Depth 5 |
        Set-Content -LiteralPath $journal -Encoding utf8
}
Write-Output "保留 $($retained -join ' ')，已移动 $($moves.Count) 项。"
