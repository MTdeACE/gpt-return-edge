param([switch]$Public)
$ErrorActionPreference = 'Stop'
function Run([string]$Command, [string[]]$Arguments) {
    & $Command @Arguments
    if ($LASTEXITCODE -ne 0) { throw "$Command failed (exit $LASTEXITCODE)." }
}
$root = Split-Path -Parent $PSScriptRoot
Push-Location $root
try {
    Get-Command git, gh -ErrorAction Stop | Out-Null
    & gh auth status
    if ($LASTEXITCODE -ne 0) { Run gh @('auth','login','--hostname','github.com','--web','--git-protocol','https') }
    $owner = (& gh api user --jq '.login')
    if ($LASTEXITCODE -ne 0 -or $owner -ne 'MTdeACE') { throw 'Sign into the intended GitHub account (MTdeACE) first.' }
    $repo = "$owner/gpt-return-edge"
    $asset = Join-Path $root 'dist/GPT-Return-Edge-v3.1.0.zip'
    if (!(Test-Path $asset)) { throw 'Missing release ZIP in dist/.' }
    if (Test-Path '.git') { throw 'This script expects a freshly extracted project without a .git folder; it will not overwrite an existing repository.' }
    $ErrorActionPreference = 'Continue'
    $ErrorActionPreference = 'Continue'
    & gh repo view $repo --json name 2>$null
    $ErrorActionPreference = 'Stop'
    $ErrorActionPreference = 'Stop'
    if ($LASTEXITCODE -eq 0) { throw "Repository $repo already exists. This script will not overwrite it." }
    Run gh @('auth','setup-git')
    Run git @('init','-b','main')
    Run git @('add','--all')
    Run git @('commit','-m','Initial release: GPT Return v3.1.0')
    $visibility = if ($Public) { '--public' } else { '--private' }
    Run gh @('repo','create',$repo,$visibility,'--description','Return to a marked passage in ChatGPT using official search.','--source=.','--remote=origin','--push')
    Run gh @('release','create','v3.1.0',$asset,'--repo',$repo,'--title','GPT Return v3.1.0','--notes','Native context menus, official search automation, and automatic sidebar expansion. Signed-in Edge compatibility is not independently verified.')
    Write-Host "Published: https://github.com/$repo/releases/tag/v3.1.0"
} finally { Pop-Location }


