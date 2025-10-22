<#
Licensed to the Apache Software Foundation (ASF) under one
or more contributor license agreements.  See the NOTICE file
distributed with this work for additional information
regarding copyright ownership.  The ASF licenses this file
to you under the Apache License, Version 2.0 (the
"License"); you may not use this file except in compliance
with the License.  You may obtain a copy of the License at

    https://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing,
software distributed under the License is distributed on an
"AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
KIND, either express or implied.  See the License for the
specific language governing permissions and limitations
under the License.
#>

[CmdletBinding()]
param(
    [string] $WrapperJar, 
    [string] $WrapperUrl, 
    [string] $WrapperChecksum, 
    [string] $WrapperChecksumAlgorithm, 
    [switch] $Quiet
)

$ErrorActionPreference = "Stop"

function Test-WrapperChecksum([string] $filePath, [string] $expectedChecksum, [string] $checksumAlgorithm) {
    if (-not $expectedChecksum) {
        return
    }

    try {
        $fileChecksum = (Get-FileHash -Algorithm $checksumAlgorithm -Path $filePath).Hash
    } catch [System.IO.FileNotFoundException] {
        Write-Error "File not found: $filePath"
        exit 1
    }

    if ($fileChecksum -eq $expectedChecksum) {
        if (-not $Quiet) {
            Write-Host "Checksum verified: $fileChecksum"
        }
    } else {
        Write-Error "Checksum validation failed. Expected '$expectedChecksum' but got '$fileChecksum'."
        exit 1
    }
}

if (-not $WrapperJar) {
    $WrapperJar = "${PSScriptRoot}/maven-wrapper.jar"
}

if (-not $WrapperUrl) {
    $propertiesFile = "${PSScriptRoot}/maven-wrapper.properties"
    if (Test-Path $propertiesFile) {
        $properties = @{}
        Get-Content $propertiesFile | ForEach-Object { 
            $property = $_.Split('=')
            $properties[$property[0]] = $property[1].Trim()
        }
        $WrapperUrl = $properties["wrapperUrl"]
    }
}

if (-not $WrapperUrl) {
    # This is the corrected, modern URL for the maven-wrapper jar
    $WrapperUrl = "https://repo.maven.apache.org/maven2/org/apache/maven/wrapper/maven-wrapper/3.2.0/maven-wrapper-3.2.0.jar"
}

$outputFile = [System.IO.Path]::GetFullPath($WrapperJar)

if (Test-Path $outputFile) {
    Test-WrapperChecksum -filePath $outputFile -expectedChecksum $WrapperChecksum -checksumAlgorithm $WrapperChecksumAlgorithm
} else {
    $parentDirectory = [System.IO.Path]::GetDirectoryName($outputFile)
    if (-not (Test-Path $parentDirectory)) {
        New-Item -ItemType directory -Path $parentDirectory | Out-Null
    }

    if (-not $Quiet) {
        Write-Host "Downloading $WrapperUrl"
    }
    
    $proxy = [System.Net.WebRequest]::GetSystemWebProxy()
    $proxy.Credentials = [System.Net.CredentialCache]::DefaultCredentials

    $webClient = New-Object System.Net.WebClient
    $webClient.Proxy = $proxy
    $webClient.DownloadFile($WrapperUrl, $outputFile)

    if (-not $Quiet) {
        Write-Host "Downloaded to $outputFile"
    }

    Test-WrapperChecksum -filePath $outputFile -expectedChecksum $WrapperChecksum -checksumAlgorithm $WrapperChecksumAlgorithm
}
