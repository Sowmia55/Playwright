# Append Oracle query cells to an existing Databricks SQL notebook via Workspace API.
#
# Prerequisites:
#   1. Personal access token with workspace access (User Settings → Developer → Access tokens)
#   2. DATABRICKS_TOKEN env var set, or pass -Token
#
# Defaults match notebook:
#   https://dbc-73b1c988-a897.cloud.databricks.com/editor/notebooks/1553855839901604?o=7474657399464823
#
# Usage (PowerShell):
#   $env:DATABRICKS_TOKEN = "dapi..."
#   .\shared\scripts\push-databricks-notebook.ps1
#
#   # Replace entire notebook instead of append:
#   .\shared\scripts\push-databricks-notebook.ps1 -Mode replace

param(
    [string]$Host = "https://dbc-73b1c988-a897.cloud.databricks.com",
    [string]$Token = $env:DATABRICKS_TOKEN,
    [long]$NotebookObjectId = 1553855839901604,
    [string]$SourceFile = (Join-Path $PSScriptRoot "..\..\sql\databricks-oracle-queries.notebook.sql"),
    [ValidateSet("append", "replace")]
    [string]$Mode = "append"
)

$ErrorActionPreference = "Stop"

if (-not $Token) {
    Write-Error "DATABRICKS_TOKEN is not set. Generate a token in Databricks → User Settings → Developer → Access tokens."
}

if (-not (Test-Path $SourceFile)) {
    Write-Error "Source notebook file not found: $SourceFile"
}

$headers = @{
    Authorization = "Bearer $Token"
}

function Invoke-Databricks {
    param(
        [string]$Method,
        [string]$Path,
        [hashtable]$Query = @{},
        [object]$Body = $null
    )

    $uriBuilder = [System.UriBuilder]"$Host$Path"
    if ($Query.Count -gt 0) {
        $qs = ($Query.GetEnumerator() | ForEach-Object { "{0}={1}" -f $_.Key, [uri]::EscapeDataString([string]$_.Value) }) -join "&"
        $uriBuilder.Query = $qs
    }

    $params = @{
        Uri = $uriBuilder.Uri
        Method = $Method
        Headers = $headers
    }

    if ($Body -ne $null) {
        $params.Body = ($Body | ConvertTo-Json -Depth 5)
        $params.ContentType = "application/json"
    }

    try {
        return Invoke-RestMethod @params
    }
    catch {
        $detail = $_.ErrorDetails.Message
        if ($detail) { Write-Error "Databricks API failed: $detail" }
        throw
    }
}

Write-Host "Resolving notebook path for object_id=$NotebookObjectId ..."
$status = Invoke-Databricks -Method GET -Path "/api/2.0/workspace/get-status" -Query @{ object_id = $NotebookObjectId }
$notebookPath = $status.path
$language = if ($status.language) { $status.language } else { "SQL" }

Write-Host "Notebook: $notebookPath (language=$language)"

$newContent = Get-Content -Path $SourceFile -Raw -Encoding UTF8

if ($Mode -eq "append") {
    Write-Host "Exporting existing notebook content ..."
    $exportUri = "$Host/api/2.0/workspace/export?path=$([uri]::EscapeDataString($notebookPath))&format=SOURCE&direct_download=true"
    $existing = Invoke-WebRequest -Uri $exportUri -Headers $headers -Method GET
  $existingText = $existing.Content
    if ($existingText -and $existingText.Trim().Length -gt 0) {
        $merged = $existingText.TrimEnd() + "`r`n`r`n" + $newContent.TrimStart()
    }
    else {
        $merged = $newContent
    }
}
else {
    $merged = $newContent
}

$bytes = [System.Text.Encoding]::UTF8.GetBytes($merged)
$base64 = [Convert]::ToBase64String($bytes)

Write-Host "Importing notebook ($Mode) ..."
Invoke-Databricks -Method POST -Path "/api/2.0/workspace/import" -Body @{
    path = $notebookPath
    format = "SOURCE"
    language = $language
    content = $base64
    overwrite = $true
}

Write-Host "Done. Open: $Host/editor/notebooks/$NotebookObjectId?o=7474657399464823"
