@echo off
chcp 65001 >nul
echo ============================================
echo   Installing Full-Stack Dependencies...
echo ============================================

echo [1/4] Installing Next.js, React & Tailwind v4...
call npm install next react react-dom --legacy-peer-deps
if errorlevel 1 goto :error

echo [2/4] Installing Core, Auth, DB, Charts & Markdown...
call npm install lucide-react clsx tailwind-merge zod sonner @prisma/client bcryptjs jose react-hook-form @hookform/resolvers recharts react-markdown remark-gfm rehype-sanitize --legacy-peer-deps
if errorlevel 1 goto :error

echo [3/4] Installing TypeScript, Tailwind PostCSS & Prisma CLI...
call npm install -D typescript @types/node @types/react @types/react-dom @types/bcryptjs tailwindcss @tailwindcss/postcss postcss prisma --legacy-peer-deps
if errorlevel 1 goto :error

echo [4/4] Setting up package.json scripts...
call npm pkg set scripts.dev="next dev" scripts.build="next build" scripts.start="next start" scripts.typecheck="tsc --noEmit"

echo.
echo ============================================
echo   ALL DONE! Ready for Antigravity.
echo ============================================
pause
exit /b 0

:error
echo.
echo [ERROR] Installation failed. Check your internet/VPN and run again.
pause
exit /b 1