... existing code ...
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /R /C:"IPv4 Address"') do (
    for /f "tokens=1" %%b in ("%%a") do echo   - Trong mang LAN/WiFi: http://%%b:%SERVER_PORT%/
)
echo   - Dong bo Dam may    : https://giangnam146-8081e-default-rtdb.asia-southeast1.firebasedatabase.app
echo ============================================================================
echo.
... existing code ...