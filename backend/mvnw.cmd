@REM ----------------------------------------------------------------------------
@REM Licensed to the Apache Software Foundation (ASF) under one
@REM or more contributor license agreements.  See the NOTICE file
@REM distributed with this work for additional information
@REM regarding copyright ownership.  The ASF licenses this file
@REM to you under the Apache License, Version 2.0 (the
@REM "License"); you may not use this file except in compliance
@REM with the License.  You may obtain a copy of the License at
@REM
@REM    https://www.apache.org/licenses/LICENSE-2.0
@REM
@REM Unless required by applicable law or agreed to in writing,
@REM software distributed under the License is distributed on an
@REM "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
@REM KIND, either express or implied.  See the License for the
@REM specific language governing permissions and limitations
@REM under the License.
@REM ----------------------------------------------------------------------------

@echo off

setlocal

set MAVEN_PROJECT_BASE_DIR_PATH=%~dp0
set MAVEN_PROJECT_BASE_DIR_PATH=%MAVEN_PROJECT_BASE_DIR_PATH:~0,-1%

set MAVEN_HOME_CANDIDATE_PATH=%MAVEN_PROJECT_BASE_DIR_PATH%\.mvn\wrapper\apache-maven-3.9.4

if exist "%MAVEN_HOME_CANDIDATE_PATH%" (
  set MAVEN_HOME=%MAVEN_HOME_CANDIDATE_PATH%
) else (
  set MAVEN_HOME=
)

set MAVEN_OPTS_CANDIDATE_PATH=%MAVEN_PROJECT_BASE_DIR_PATH%\.mvn\jvm.config

if exist "%MAVEN_OPTS_CANDIDATE_PATH%" (
  for /F "usebackq tokens=*" %%a in ("%MAVEN_OPTS_CANDIDATE_PATH%") do set "MAVEN_OPTS=%%a %MAVEN_OPTS%"
)

set MAVEN_BATCH_ECHO=on
set MAVEN_BATCH_PAUSE=off
if defined MAVEN_TERMINATE_CMD (call :end %MAVEN_TERMINATE_CMD%)

pushd "%MAVEN_PROJECT_BASE_DIR_PATH%"

if defined MAVEN_SKIP_RC ( goto skipRc )
if exist .mvn\mavenrc_pre.cmd ( call .mvn\mavenrc_pre.cmd ) || exit /B 1
:skipRc

if not defined MAVEN_HOME ( goto downloadMaven )

:run
set MAVEN_CMD_LINE_ARGS=%*

"%MAVEN_HOME%\bin\mvn.cmd" %MAVEN_CMD_LINE_ARGS%
if ERRORLEVEL 1 (goto error)
if not defined MAVEN_SKIP_RC ( if exist .mvn\mavenrc_post.cmd ( call .mvn\mavenrc_post.cmd ) || exit /B 1 )
goto end

:error
if not defined MAVEN_SKIP_RC ( if exist .mvn\mavenrc_post.cmd ( call .mvn\mavenrc_post.cmd ) )
set "MAVEN_CMD_EXIT_CODE=%ERRORLEVEL%"
if not defined MAVEN_BATCH_PAUSE (pause)
exit /B %MAVEN_CMD_EXIT_CODE%

:end
if not defined MAVEN_SKIP_RC ( if exist .mvn\mavenrc_post.cmd ( call .mvn\mavenrc_post.cmd ) )
popd
if defined MAVEN_TERMINATE_CMD (exit /B %MAVEN_CMD_EXIT_CODE%)
endlocal
exit /B %MAVEN_CMD_EXIT_CODE%

:downloadMaven
set "MVNW_VERBOSE=false"
if "%1"=="-v" (set "MVNW_VERBOSE=true")
if "%1"=="--verbose" (set "MVNW_VERBOSE=true")

set MAVEN_WRAPPER_JAR_PATH=%MAVEN_PROJECT_BASE_DIR_PATH%\.mvn\wrapper\maven-wrapper.jar

if not exist "%MAVEN_WRAPPER_JAR_PATH%" (
  echo.----- MAVEN WRAPPER SCRIPT HELPER BEGIN -----
  echo.The Aether Wagon that is used by the Maven Wrapper is not available in the local repository.
  echo.The following command will be executed to download it:
  echo.
  echo.  powershell -ExecutionPolicy Bypass -File "%MAVEN_PROJECT_BASE_DIR_PATH%\.mvn\wrapper\MavenWrapperDownloader.ps1"
  echo.
  echo.----- MAVEN WRAPPER SCRIPT HELPER END -----
  echo.
  powershell -ExecutionPolicy Bypass -File "%MAVEN_PROJECT_BASE_DIR_PATH%\.mvn\wrapper\MavenWrapperDownloader.ps1"
)

set MAVEN_WRAPPER_PROPERTIES_PATH=%MAVEN_PROJECT_BASE_DIR_PATH%\.mvn\wrapper\maven-wrapper.properties

if not exist "%MAVEN_WRAPPER_PROPERTIES_PATH%" (
  echo.
  echo.----- MAVEN WRAPPER SCRIPT HELPER BEGIN -----
  echo.The file maven-wrapper.properties is missing.
  echo.The following command will be executed to create it:
  echo.
  echo.  java -cp "%MAVEN_WRAPPER_JAR_PATH%" org.apache.maven.wrapper.MavenWrapperExecutor -v
  echo.
  echo.----- MAVEN WRAPPER SCRIPT HELPER END -----
  echo.
  java -cp "%MAVEN_WRAPPER_JAR_PATH%" org.apache.maven.wrapper.MavenWrapperExecutor -v
)

if "%MVNW_VERBOSE%"=="true" (
  echo.----- MAVEN WRAPPER SCRIPT HELPER BEGIN -----
  echo.The following command will be executed to download the Maven distribution:
  echo.
  echo.  java -Dmaven.multiModuleProjectDirectory="%MAVEN_PROJECT_BASE_DIR_PATH%" -cp "%MAVEN_WRAPPER_JAR_PATH%" org.apache.maven.wrapper.MavenWrapperExecutor -Dwrapper.fork.id=wrapper -Dwrapper.properties="%MAVEN_WRAPPER_PROPERTIES_PATH%" org.apache.maven.wrapper.WrapperExecutor prepare
  echo.
  echo.----- MAVEN WRAPPER SCRIPT HELPER END -----
  echo.
  java -Dmaven.multiModuleProjectDirectory="%MAVEN_PROJECT_BASE_DIR_PATH%" -cp "%MAVEN_WRAPPER_JAR_PATH%" org.apache.maven.wrapper.MavenWrapperExecutor -Dwrapper.fork.id=wrapper -Dwrapper.properties="%MAVEN_WRAPPER_PROPERTIES_PATH%" org.apache.maven.wrapper.WrapperExecutor prepare
) else (
  java -Dmaven.multiModuleProjectDirectory="%MAVEN_PROJECT_BASE_DIR_PATH%" -cp "%MAVEN_WRAPPER_JAR_PATH%" org.apache.maven.wrapper.MavenWrapperExecutor -Dwrapper.fork.id=wrapper -Dwrapper.properties="%MAVEN_WRAPPER_PROPERTIES_PATH%" org.apache.maven.wrapper.WrapperExecutor prepare > nul
)

if not "%ERRORLEVEL%" == "0" (
  echo.
  echo.----- MAVEN WRAPPER SCRIPT HELPER BEGIN -----
  echo.The Maven distribution could not be downloaded.
  echo.The following command was executed:
  echo.
  echo.  java -Dmaven.multiModuleProjectDirectory="%MAVEN_PROJECT_BASE_DIR_PATH%" -cp "%MAVEN_WRAPPER_JAR_PATH%" org.apache.maven.wrapper.MavenWrapperExecutor -Dwrapper.fork.id=wrapper -Dwrapper.properties="%MAVEN_WRAPPER_PROPERTIES_PATH%" org.apache.maven.wrapper.WrapperExecutor prepare
  echo.
  echo.----- MAVEN WRAPPER SCRIPT HELPER END -----
  echo.
  exit /B 1
)

set MAVEN_HOME=%MAVEN_PROJECT_BASE_DIR_PATH%\.mvn\wrapper\maven
goto run
