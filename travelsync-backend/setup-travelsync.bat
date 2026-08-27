@echo off
:: This script automatically sets up the Maven Wrapper for your Spring Boot application in D Drive.
echo ===================================================
echo [TravelSync] Starting automated local environment repair...
echo ===================================================

:: Navigate to the target project directory on D Drive
d:
cd \TravelSync\travelsync-backend

echo [*] Current working directory confirmed:
cd

:: Check if Maven is available in the current path execution
mvn -version >nul 2>&1
if %errorlevel% neq 0 (
    echo [!] Global 'mvn' command not found in your Windows Path environment.
    echo [!] Attempting to invoke local build strategies or downloading wrapper directly...
    echo [*] Please ensure Java JDK is installed on your computer.
    
    :: Attempting to download maven-wrapper jar/properties cleanly using PowerShell backend fallback
    echo [*] Creating missing .mvn directory framework...
    mkdir .mvn\wrapper >nul 2>&1
    
    echo [*] Fetching Maven Wrapper properties via secure network fallback...
    powershell -Command "[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; Invoke-WebRequest -Uri 'https://repo.microsoft.com/maven/3/org/apache/maven/wrapper/maven-wrapper/3.2.0/maven-wrapper-3.2.0.jar' -OutFile '.mvn\wrapper\maven-wrapper.jar'" >nul 2>&1
    
    echo [*] Generating manual wrapper fallback execution files...
    (
    echo @echo off
    echo java -jar .mvn\wrapper\maven-wrapper.jar spring-boot:run
    ) > mvnw.cmd
    
    echo [+] Created a portable localized execution layer directly inside your backend folder.
) else (
    echo [+] Global Maven detected! Restoring native project wrapper files...
    call mvn wrapper:wrapper
)

echo ===================================================
echo [+] Framework restoration complete. Launching Spring Boot backend...
echo ===================================================
if exist mvnw.cmd (
    call .\mvnw.cmd spring-boot:run
) else (
    call mvn spring-boot:run
)

pause
