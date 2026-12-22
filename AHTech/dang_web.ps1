# Dong goi web de dua len host.
# Ket qua: publish\ (tai len host) va publish-sql\ (chay tren database cua host).
$ErrorActionPreference = 'Stop'
$goc = $PSScriptRoot
$publish = Join-Path $goc 'publish'
$publishSql = Join-Path $goc 'publish-sql'
$msbuild = 'C:\Program Files\Microsoft Visual Studio\18\Community\MSBuild\Current\Bin\MSBuild.exe'

foreach ($thuMuc in $publish, $publishSql) {
    if (Test-Path $thuMuc) { Remove-Item $thuMuc -Recurse -Force }
}

& $msbuild (Join-Path $goc 'AHTech.Web\AHTech.Web.csproj') /nologo /verbosity:minimal `
    /p:Configuration=Release /p:DeployOnBuild=true /p:WebPublishMethod=FileSystem `
    /p:DeployDefaultTarget=WebPublish "/p:publishUrl=$publish" `
    /p:AutoParameterizationWebConfigConnectionStrings=false
if ($LASTEXITCODE -ne 0) { throw 'Build loi, dung lai.' }

# Host khong cho dung lenh USE, database da duoc chon san.
New-Item -ItemType Directory $publishSql | Out-Null
Get-ChildItem (Join-Path $goc 'Database') -Filter '0*.sql' | ForEach-Object {
    Get-Content $_.FullName -Encoding UTF8 |
        Where-Object { $_ -notmatch '^USE AHTech;\s*$' } |
        Set-Content (Join-Path $publishSql $_.Name) -Encoding UTF8
}

# Trinh quan ly file cua host khong tai duoc ca thu muc, nen nen thanh mot file.
$zip = Join-Path $goc 'publish.zip'
if (Test-Path $zip) { Remove-Item $zip -Force }
Compress-Archive -Path (Join-Path $publish '*') -DestinationPath $zip

Write-Host "Xong. Tai $zip len thu muc site1 roi giai nen."
