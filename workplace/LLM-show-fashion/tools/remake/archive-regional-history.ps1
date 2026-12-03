param([switch]$Apply)

$ErrorActionPreference = 'Stop'
$fashion = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '../..')).Path
$workspace = (Resolve-Path -LiteralPath (Join-Path $fashion '../..')).Path
$temporary = Join-Path $workspace '.tmp/fashion-r26-r35'
$archive = Join-Path $fashion 'obsoleted/r29-closeout'
$ledgerPath = Join-Path $archive 'moves.json'
$results = Join-Path $fashion 'results'
$runtime = Join-Path $fashion 'ai-workspace/runtime'
$rounds = Join-Path $runtime 'review-rounds'
$firstKept = 24
$lastKept = 29
$offset = 60
$kept = @($firstKept..$lastKept)
$keptInternal = $kept | ForEach-Object { $_ + $offset }
$policyPath = Join-Path $fashion 'ai-workspace/state/iteration-limit.json'
$policy = Get-Content -Raw -Encoding UTF8 -LiteralPath $policyPath | ConvertFrom-Json

function Assert-Inside([string]$Path, [string]$Parent) {
    $candidate = [IO.Path]::GetFullPath($Path)
    $base = [IO.Path]::GetFullPath($Parent).TrimEnd('\', '/') + [IO.Path]::DirectorySeparatorChar
    if (!$candidate.StartsWith($base, [StringComparison]::OrdinalIgnoreCase)) {
        throw "Path is outside archive scope: $candidate"
    }
    $current = $candidate
    while ($current -and $current.StartsWith($base, [StringComparison]::OrdinalIgnoreCase)) {
        if (Test-Path -LiteralPath $current) {
            $item = Get-Item -LiteralPath $current -Force
            if ($item.Attributes -band [IO.FileAttributes]::ReparsePoint) {
                throw "Archive path contains a reparse point: $current"
            }
        }
        $current = [IO.Path]::GetDirectoryName($current)
    }
}

function New-Move([string]$Source, [string]$Relative) {
    $resolved = (Resolve-Path -LiteralPath $Source).Path
    Assert-Inside $resolved $workspace
    $target = Join-Path $archive $Relative
    Assert-Inside $target $archive
    Assert-Inside $target $fashion
    [PSCustomObject]@{ from = $resolved; to = $target }
}

function Get-LiveArtFolders {
    $files = @('catalog.json', 'review-session.json', 'reviews.json') | ForEach-Object { Join-Path $runtime $_ }
    foreach ($number in $keptInternal) {
        $snapshot = Join-Path $rounds "round-$number"
        $files += @('catalog.json', 'session.json', 'reviews.json', 'regional/plan.json') | ForEach-Object { Join-Path $snapshot $_ }
    }
    $folders = @{}
    foreach ($file in $files) {
        if (!(Test-Path -LiteralPath $file)) { continue }
        $text = Get-Content -Raw -Encoding UTF8 -LiteralPath $file
        foreach ($match in [regex]::Matches($text, '"/ai/([a-z]+/v-[a-f0-9]{16})/')) {
            $folders[$match.Groups[1].Value] = $true
        }
    }
    return $folders
}

$moves = if (Test-Path -LiteralPath $ledgerPath) {
    (Get-Content -Raw -Encoding UTF8 -LiteralPath $ledgerPath | ConvertFrom-Json).moves
} else {
    foreach ($old in Get-ChildItem -LiteralPath $results -Directory) {
        if ($old.Name -match '^R(\d+)$' -and [int]$Matches[1] -notin $kept) {
            New-Move $old.FullName ('results/' + $old.Name)
        }
    }
    $runtimeHistory = @{
        rounds = $rounds
        controls = Join-Path $rounds 'controls'
        carried = Join-Path $rounds 'carried'
    }
    foreach ($branch in @('rounds', 'controls', 'carried')) {
        $parent = $runtimeHistory[$branch]
        if (!(Test-Path -LiteralPath $parent)) { continue }
        foreach ($old in Get-ChildItem -LiteralPath $parent -Directory) {
            if ($old.Name -match '^round-(\d+)$' -and [int]$Matches[1] -notin $keptInternal) {
                New-Move $old.FullName ('runtime/' + $branch + '/' + $old.Name)
            }
        }
    }
    $sessions = Join-Path $results 'archived/rounds/sessions'
    foreach ($draw in Get-ChildItem -LiteralPath $sessions -File) {
        if ($draw.Name -match '^round-(\d+)\.json$' -and [int]$Matches[1] -notin $keptInternal) {
            New-Move $draw.FullName ('draws/' + $draw.Name)
        }
    }
    $liveArt = Get-LiveArtFolders
    foreach ($role in Get-ChildItem -LiteralPath (Join-Path $runtime 'ai') -Directory) {
        if ($role.Name -notmatch '^[a-z]+$') { continue }
        foreach ($asset in Get-ChildItem -LiteralPath $role.FullName -Directory) {
            $id = $role.Name + '/' + $asset.Name
            if ($asset.Name -match '^v-[a-f0-9]{16}$' -and !$liveArt.ContainsKey($id)) {
                New-Move $asset.FullName ('runtime/ai/' + $id)
            }
        }
    }
    $campaignScratch = @(
        $temporary
        (Join-Path $workspace '.tmp/mistral-r26')
        (Join-Path $workspace '.tmp/seed-r26-inspect.py')
        (Join-Path $fashion 'r29-browser-export.html')
    )
    foreach ($source in $campaignScratch) {
        if (Test-Path -LiteralPath $source) { New-Move $source ('temporary/' + (Split-Path -Leaf $source)) }
    }
}

if (!$Apply) {
    [PSCustomObject]@{ latestCompleted = $policy.completedRound; keep = $kept; candidatesNow = @($moves).Count; applied = $false; moves = @($moves) } | ConvertTo-Json -Depth 6
    return
}
if ($policy.completedRound -ne ($lastKept + $offset) -or $policy.maxReviewRound -ne ($lastKept + $offset)) {
    throw 'R29 must be complete before archiving the earlier editions.'
}
$startingBaseline = 'results/R25/iteration-baseline.json'
if ($policy.initialUserBaseline.path -ne $startingBaseline -or
    (Get-FileHash -LiteralPath (Join-Path $fashion $startingBaseline)).Hash.ToLowerInvariant() -ne $policy.initialUserBaseline.sha256) {
    throw 'The R25 user baseline differs from the frozen starting evidence.'
}

foreach ($number in $kept) {
    $label = 'R' + $number
    $edition = Join-Path $results $label
    $delivery = Get-Content -Raw -Encoding UTF8 -LiteralPath (Join-Path $edition 'scoring/feedback-delivery.json') | ConvertFrom-Json
    $manifest = Get-Content -Raw -Encoding UTF8 -LiteralPath (Join-Path $edition 'manifest.json') | ConvertFrom-Json
    $internal = $number + $offset
    $next = if ($number -in @(25, $lastKept)) { $null } else { $internal + 1 }
    $rules = if ($number -le 25) { '2026-12-02-regional-v1' } else { '2026-12-02-regional-v2' }
    if ($delivery.round -ne $internal -or $delivery.nextRound -ne $next -or $delivery.verified -ne 13 -or
        $manifest.rulesVersion -ne $rules -or $manifest.round -ne $internal) {
        throw "Incomplete signed delivery: $label"
    }
    foreach ($id in $policy.roleIds) {
        $author = @($delivery.authors | Where-Object role -eq $id)
        $signed = $manifest.characters.$id
        $boundAuthor = if ($number -le 25) { "/root/fashion_$id" } else { $policy.authorAgents.$id }
        if ($author.Count -ne 1 -or $author[0].author -ne $boundAuthor -or
            $author[0].reportSha256 -ne $signed.reportSha256 -or $author[0].feedbackSha256 -ne $signed.feedbackSha256) {
            throw "Invalid archival delivery for $label/$id"
        }
        $files = @{
            'review.json' = $signed.reportSha256
            'feedback.md' = $signed.feedbackSha256
            'feedback-received.json' = $author[0].receiptSha256
        }
        foreach ($file in $files.Keys) {
            $artifact = Join-Path $edition "$id/$file"
            if ((Get-FileHash -LiteralPath $artifact).Hash.ToLowerInvariant() -ne $files[$file]) {
                throw "Invalid $file for $label/$id"
            }
        }
    }
}

$versionsPath = Join-Path $results 'versions.json'
$versions = @(Get-Content -Raw -Encoding UTF8 -LiteralPath $versionsPath | ConvertFrom-Json | Where-Object { $_.round -in $keptInternal })
if (($versions.round -join ',') -ne ($keptInternal -join ',')) { throw 'Active gallery records do not match R24–R29.' }
$regionalPath = Join-Path $rounds 'regional-index.json'
$regional = Get-Content -Raw -Encoding UTF8 -LiteralPath $regionalPath | ConvertFrom-Json
$regional.rounds = @($regional.rounds | Where-Object { $_.round -in $keptInternal })
if (($regional.rounds.round -join ',') -ne ($keptInternal -join ',') -or $regional.latest -ne ($lastKept + $offset)) {
    throw 'Active review records do not match R24–R29.'
}
$r23Portrait = '^/review-rounds/round-83/(assets/ai/[a-z]+/v-[a-f0-9]{16}/character\.svg)$'
$priorPortraits = @{}
foreach ($number in $kept) {
    $internal = $number + $offset
    $frozen = Join-Path $rounds ('round-' + $internal)
    $frozenPlan = (Get-FileHash -LiteralPath (Join-Path $frozen 'regional/plan.json')).Hash.ToLowerInvariant()
    $record = $regional.rounds | Where-Object round -eq $internal
    if ($record.sha256 -ne $frozenPlan -or $record.plan -ne "/review-rounds/round-$internal/regional/plan.json") {
        throw "Retained review index does not match R$number"
    }
    if ($number -eq $firstKept) {
        $plan = Get-Content -Raw -Encoding UTF8 -LiteralPath (Join-Path $frozen 'regional/plan.json') | ConvertFrom-Json
        foreach ($role in $plan.roles) {
            if ($role.prior.url -notmatch $r23Portrait) { throw "Unexpected prior art URL for R24/$($role.id)" }
            $relative = $Matches[1]
            $priorFile = Join-Path $rounds "round-83/$relative"
            if (!(Test-Path -LiteralPath $priorFile)) { $priorFile = Join-Path $archive "runtime/rounds/round-83/$relative" }
            if ((Get-FileHash -LiteralPath $priorFile).Hash.ToLowerInvariant() -ne $role.prior.sha256) {
                throw "Invalid R23 comparison portrait for R24/$($role.id)"
            }
            $priorPortraits[$role.prior.url] = $role.prior.sha256
        }
        if ($priorPortraits.Count -ne 13) { throw 'R24 comparison portrait coverage is incomplete.' }
    }
    foreach ($file in @('catalog.json', 'session.json', 'regional/plan.json')) {
        $text = Get-Content -Raw -Encoding UTF8 -LiteralPath (Join-Path $frozen $file)
        foreach ($link in [regex]::Matches($text, '/review-rounds/(?:controls/)?round-(\d+)[^"\s]*')) {
            if ([int]$link.Groups[1].Value -notin $keptInternal -and !$priorPortraits.ContainsKey($link.Value)) {
                throw "Retained $number $file still depends on $($link.Value)"
            }
        }
    }
}

foreach ($move in $moves) {
    Assert-Inside $move.from $workspace
    Assert-Inside $move.to $archive
    Assert-Inside $move.to $fashion
    if ((Test-Path -LiteralPath $move.from) -eq (Test-Path -LiteralPath $move.to)) {
        throw "Archive source and destination are ambiguous: $($move.from)"
    }
}
if (!(Test-Path -LiteralPath $ledgerPath)) {
    New-Item -ItemType Directory -Path $archive -Force | Out-Null
    [PSCustomObject]@{ keep = $kept; moves = @($moves); comparisonPortraits = $priorPortraits } | ConvertTo-Json -Depth 6 | Set-Content -Encoding UTF8 -LiteralPath $ledgerPath
}
foreach ($move in $moves) {
    if (!(Test-Path -LiteralPath $move.from)) { continue }
    $source = (Resolve-Path -LiteralPath $move.from).Path
    Assert-Inside $source $workspace
    New-Item -ItemType Directory -Path (Split-Path -Parent $move.to) -Force | Out-Null
    Move-Item -LiteralPath $source -Destination $move.to
}

ConvertTo-Json -InputObject $versions -Depth 8 | Set-Content -Encoding UTF8 -LiteralPath $versionsPath
$regional | ConvertTo-Json -Depth 8 | Set-Content -Encoding UTF8 -LiteralPath $regionalPath
$carryPath = Join-Path $rounds 'carried-map.json'
$carry = Get-Content -Raw -Encoding UTF8 -LiteralPath $carryPath | ConvertFrom-Json
$remaining = @{}
foreach ($property in $carry.rounds.PSObject.Properties) {
    if ([int]$property.Name -in $keptInternal -and [int]$property.Value -in $keptInternal) {
        $remaining[$property.Name] = $property.Value
    }
}
$carry.rounds = $remaining
$carry | ConvertTo-Json -Depth 8 | Set-Content -Encoding UTF8 -LiteralPath $carryPath

node (Join-Path $PSScriptRoot 'publish-regional-round.mjs') 'R29'
if ($LASTEXITCODE -ne 0) { throw 'The R29 gallery could not be refreshed.' }
[PSCustomObject]@{ applied = $true; kept = $kept; moved = @($moves).Count; comparisonPortraits = $priorPortraits.Count; ledger = $ledgerPath } | ConvertTo-Json -Compress
