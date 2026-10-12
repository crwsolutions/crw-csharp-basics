<#
.SYNOPSIS
    Builds the self-contained, offline reveal.js presentation from Markdown slides.

.DESCRIPTION
    This is the build entry point for the presentation Proof of Concept.

    - Production:   .\build.ps1            -> output\presentation.html
    - Development:  .\build.ps1 -Dev       -> output\presentation.dev.html
                    (adds a slide-navigation dropdown and, with -Watch, live reload;
                     opening it keeps the current slide via the URL hash)
    - Continuous:   .\build.ps1 -Dev -Watch  (keeps rebuilding while slides/theme change)

    The build is a thin, robust wrapper around build.js (Node). Node is the
    runtime both reveal.js and mermaid are distributed for; PowerShell parses the
    arguments, locates Node, restores dependencies if missing, and reports
    friendly errors.

    Output is a single standalone HTML file with all CSS, JavaScript, Mermaid
    diagrams and images embedded. It works offline with no external dependencies.
    Only the source files (slides/, theme/, presentation.json, this script) are
    meant to be committed; the output/ folder is generated.

.PARAMETER Dev
    Build the developer variant (slide-nav dropdown, hash position) to
    output\presentation.dev.html.

.PARAMETER Watch
    (Development only) Keep rebuilding whenever a slide or the theme changes and
    enable live reload in the dev page.

.EXAMPLE
    .\build.ps1

.EXAMPLE
    .\build.ps1 -Dev

.EXAMPLE
    .\build.ps1 -Dev -Watch
#>
[CmdletBinding()]
param(
    [switch]$Dev,
    [switch]$Watch
)

$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$nodeModules = Join-Path $root 'node_modules'
$packageJson = Join-Path $root 'package.json'
$buildJs = Join-Path $root 'build.js'

Write-Host ''
Write-Host '== C# Basics - presentation build ==' -ForegroundColor Cyan

# --- Locate a Node runtime ---------------------------------------------------
function Find-Node {
    $cmd = Get-Command node -ErrorAction SilentlyContinue
    if ($cmd) { return $cmd.Source }
    if ($env:ProgramFiles) {
        $p = Join-Path $env:ProgramFiles 'nodejs\node.exe'
        if (Test-Path $p) { return $p }
    }
    $pf86 = [Environment]::GetEnvironmentVariable('ProgramFiles(x86)')
    if ($pf86) {
        $p = Join-Path $pf86 'nodejs\node.exe'
        if (Test-Path $p) { return $p }
    }
    return $null
}

if (-not (Test-Path $packageJson)) {
    Write-Error "package.json not found in $root."
}
if (-not (Test-Path $buildJs)) {
    Write-Error "build.js not found in $root."
}

$node = Find-Node
if (-not $node) {
    Write-Host 'Node.js was not found on this machine.' -ForegroundColor Red
    Write-Host 'Install Node.js 18+ from https://nodejs.org and run this script again.' -ForegroundColor Red
    exit 1
}
Write-Host ("Node : " + (node --version).Trim())

# --- Restore dependencies if missing (needs npm once) ------------------------
$revealInstalled = Test-Path (Join-Path $nodeModules 'reveal.js\dist\reveal.js')
$mermaidInstalled = Test-Path (Join-Path $nodeModules 'mermaid\dist\mermaid.min.js')
if (-not ($revealInstalled -and $mermaidInstalled)) {
    Write-Host 'Dependencies missing - running npm install (first run only) ...' -ForegroundColor Yellow
    $npm = Get-Command npm -ErrorAction SilentlyContinue
    if (-not $npm) { Write-Error 'npm not found. Install Node.js and try again.' }
    Push-Location $root
    try {
        & npm install
        if ($LASTEXITCODE -ne 0) { Write-Error "npm install failed with exit code $LASTEXITCODE." }
    }
    finally {
        Pop-Location
    }
}

# --- Build --------------------------------------------------------------------
$nodeArgs = @($buildJs)
if ($Dev) {
    $nodeArgs += '--dev'
    if ($Watch) { $nodeArgs += '--watch' }
}

$watching = $Dev -and $Watch
if ($watching) {
    Write-Host 'Development watch mode: rebuilding as you edit slides/theme ...' -ForegroundColor Green
    Write-Host '  Live reload is served over http (node dev server, see log for the URL, default http://localhost:8420/).' -ForegroundColor Green
    Write-Host '  Open that http URL in the browser - NOT the double-clicked file, which the browser caches.' -ForegroundColor Yellow
    Write-Host '  Ctrl+C stops the watcher and the server.' -ForegroundColor DarkGray
    Push-Location $root
    try { & $node @nodeArgs } finally { Pop-Location }
    Write-Host 'Watching stopped.' -ForegroundColor DarkGray
    exit 0
}

Push-Location $root
try {
    & $node @nodeArgs
    $code = $LASTEXITCODE
}
finally {
    Pop-Location
}

if ($code -ne 0) {
    Write-Host ''
    Write-Host "Build failed (exit code $code)." -ForegroundColor Red
    exit $code
}

Write-Host ''
if ($Dev) {
    Write-Host 'Development build complete.' -ForegroundColor Green
    Write-Host ('  ' + (Join-Path $root 'output\presentation.dev.html'))
    Write-Host '  Open it in a browser. Use the slide dropdown to jump to any slide.' -ForegroundColor DarkGray
    Write-Host '  For auto-rebuild + live reload: .\build.ps1 -Dev -Watch' -ForegroundColor DarkGray
}
else {
    Write-Host 'Production build complete.' -ForegroundColor Green
    Write-Host ('  ' + (Join-Path $root 'output\presentation.html'))
    Write-Host '  Single standalone file. Open it with a double-click - no internet required.' -ForegroundColor DarkGray
}
exit 0
