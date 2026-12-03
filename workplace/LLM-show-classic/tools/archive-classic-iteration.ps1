param([string]$DownloadDirectory)

$ErrorActionPreference = 'Stop'
$project = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..')).Path
$results = (Resolve-Path -LiteralPath (Join-Path $project 'results')).Path
$repo = (Resolve-Path -LiteralPath (Join-Path $project '../..')).Path
$obsoleted = Join-Path $results 'obsoleted'

function Assert-Within($root, $literalPath) {
    $entry = Get-Item -LiteralPath $literalPath -Force
    $prefix = $root.TrimEnd('\') + '\'
    if (!$entry.FullName.StartsWith($prefix, [StringComparison]::OrdinalIgnoreCase) -or
        ($entry.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
        throw "目标必须是 $root 内的普通路径 $literalPath"
    }
    return $entry.FullName
}

$retained = @()
foreach ($number in 6..15) {
    $round = 'R{0:D2}' -f $number
    $roundRoot = Join-Path $results $round
    if ($number -lt 10 -and !(Test-Path -LiteralPath $roundRoot)) {
        $roundRoot = Join-Path $obsoleted $round
    }
    $roundRoot = Assert-Within $results $roundRoot
    $manifestPath = Join-Path $roundRoot 'version.json'
    $version = Get-Content -LiteralPath $manifestPath -Raw -Encoding UTF8 | ConvertFrom-Json
    if ($version.name -ne $round -or !$version.complete -or $version.required -ne 13 -or $version.fullyScoredCount -ne 13) {
        throw "$round 需要 13 份独立评分后才能整理"
    }
    if ($number -ge 10) {
        $retained += $round
    }
}

if (!(Test-Path -LiteralPath $obsoleted)) {
    New-Item -ItemType Directory -Path $obsoleted | Out-Null
}
$obsoleted = Assert-Within $results $obsoleted
$sources = @(1..9 | ForEach-Object { 'R{0:D2}' -f $_ }) + @('archived', 'body-remake', 'targeted-material')
$moves = @(foreach ($name in $sources) {
    $source = Join-Path $results $name
    if (!(Test-Path -LiteralPath $source)) { continue }
    [pscustomobject]@{ Name = $name; Source = (Assert-Within $results $source) }
})

$workingRoot = Join-Path $repo '.tmp'
if (Test-Path -LiteralPath $workingRoot) {
    $workingRoot = Assert-Within $repo $workingRoot
    $moves += @(Get-ChildItem -LiteralPath $workingRoot -File | ForEach-Object {
        if ($_.Name -match '^(?:judge-(?:freeze-next-round\.mjs|r(?:0[6-9]|1[0-5])-[a-z0-9-]+\.py|(?:claude|gemini)-standard-inspection\.png)|r12-n1-(?:prop-1|top-18)-source-8x\.png|minimax-r14-leg-detail\.png|gemini-native-waist-inspection\.png)$') {
            [pscustomobject]@{ Name = "review-working/$($_.Name)"; Source = (Assert-Within $workingRoot $_.FullName) }
        }
    })
}

if ($DownloadDirectory) {
    $downloads = (Get-Item -LiteralPath $DownloadDirectory).FullName
    $moves += @(Get-ChildItem -LiteralPath $downloads -File -Filter 'classic-R*-*.json' | ForEach-Object {
        if ($_.Name -cmatch '^classic-(R(?:0[6-9]|1[0-5]))-(native|gpt|deepseek|claude|grok|qwen|gemini|glm|kimi|seed|mistral|llama|minimax|hunyuan)-(browser|diagnostic|regression|regression-r(?:0[6-9]|1[0-4])|contact|overlap|headwear-contact|hair-contact|prop-contact|calibration|calibration-effect|calibration-contact)(?: \(\d+\))?\.json$') {
            $round, $role, $kind = $Matches[1], $Matches[2], $Matches[3]
            $file = Assert-Within $downloads $_.FullName
            $bundle = Get-Content -LiteralPath $file -Raw -Encoding UTF8 | ConvertFrom-Json
            $schema = if ($role -eq 'native') { 'classic-native-calibration-v1' } else { 'classic-iteration-browser-v1' }
            $legacyBrowser = $round -eq 'R06' -and $kind -eq 'browser' -and
                !$bundle.PSObject.Properties['kind'] -and $bundle.images.one -and $bundle.images.two
            if ($bundle.evidence.round -eq $round -and $bundle.evidence.role -eq $role -and
                ($bundle.kind -eq $kind -or $legacyBrowser) -and $bundle.evidence.schema -eq $schema) {
                [pscustomobject]@{ Name = "browser-downloads/$($_.Name)"; Source = $file }
            }
        }
    })
}

foreach ($round in $retained) {
    $roundRoot = Assert-Within $results (Join-Path $results $round)
    $version = Get-Content -LiteralPath (Join-Path $roundRoot 'version.json') -Raw -Encoding UTF8 | ConvertFrom-Json
    foreach ($role in $version.characters.id) {
        if ($role -notmatch '^[a-z]+$') { throw "未知角色 $role" }
        $roleRoot = Assert-Within $roundRoot (Join-Path $roundRoot $role)
        $linkedRecords = Get-Content -LiteralPath (Join-Path $roleRoot 'changes.md') -Raw -Encoding UTF8
        $ratingRoot = Assert-Within $roleRoot (Join-Path $roleRoot 'rating')
        $linkedRecords += (Get-ChildItem -LiteralPath $ratingRoot -File -Filter '*.json' | ForEach-Object {
            Get-Content -LiteralPath $_.FullName -Raw -Encoding UTF8
        }) -join "`n"
        $moves += @(Get-ChildItem -LiteralPath $roleRoot -File | ForEach-Object {
            if ($_.Name -match '^(?:.*\.(?:mjs|py|tmp)|(?:starting-|before-).*\.png|.*(?:coordinate|-(?:before|after))[^/]*\.png)$' -and
                !$linkedRecords.Contains($_.Name)) {
                [pscustomobject]@{ Name = "active-intermediates/$round/$role/$($_.Name)"; Source = (Assert-Within $roleRoot $_.FullName) }
            }
        })
    }
}

foreach ($item in $moves) {
    $destination = Join-Path $obsoleted $item.Name
    if (Test-Path -LiteralPath $destination) { throw "归档目标已存在 $destination" }
    if (!$item.Name.Contains('/')) { continue }
    $parts = $item.Name -split '/'
    $parent = $obsoleted
    foreach ($part in $parts[0..($parts.Length - 2)]) {
        $child = Join-Path $parent $part
        if (!(Test-Path -LiteralPath $child)) { New-Item -ItemType Directory -Path $child | Out-Null }
        $parent = Assert-Within $parent $child
    }
}

foreach ($item in $moves) {
    $destination = Join-Path $obsoleted $item.Name
    Move-Item -LiteralPath $item.Source -Destination $destination
    $null = Assert-Within $obsoleted $destination
}

$logPath = Join-Path $obsoleted 'moves.json'
$priorMoves = @()
if (Test-Path -LiteralPath $logPath) {
    $null = Assert-Within $obsoleted $logPath
    $priorMoves = @((Get-Content -LiteralPath $logPath -Raw -Encoding UTF8 | ConvertFrom-Json).moved)
}
$log = [ordered]@{
    retained = $retained
    moved = $priorMoves + @($moves | ForEach-Object { $_.Name })
}
$log | ConvertTo-Json | Set-Content -LiteralPath $logPath -Encoding utf8
$log | ConvertTo-Json
