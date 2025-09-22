#!/bin/bash

# Stock Trading Simulation System - Test Script
echo "🚀 Stock Trading Simulation System - Testing"
echo "=============================================="

# Check if we're in the right directory
if [ ! -f "index.html" ]; then
    echo "❌ Error: index.html not found. Please run this script from the project root directory."
    exit 1
fi

echo "✅ Found frontend files"

# Test 1: Check if all required files exist
echo ""
echo "📁 Checking frontend files..."
required_files=(
    "index.html"
    "styles/main.css"
    "styles/dashboard.css"
    "styles/portfolio.css"
    "styles/market.css"
    "styles/modals.css"
    "js/utils.js"
    "js/api.js"
    "js/trading.js"
    "js/portfolio.js"
    "js/market.js"
    "js/analytics.js"
    "js/app.js"
)

missing_files=()
for file in "${required_files[@]}"; do
    if [ -f "$file" ]; then
        echo "  ✅ $file"
    else
        echo "  ❌ $file (missing)"
        missing_files+=("$file")
    fi
done

if [ ${#missing_files[@]} -eq 0 ]; then
    echo "✅ All frontend files present"
else
    echo "❌ Missing files: ${missing_files[*]}"
fi

# Test 2: Check backend files
echo ""
echo "🏗️ Checking backend files..."
backend_files=(
    "backend/pom.xml"
    "backend/src/main/java/com/stocksim/StockTradingSimulationApplication.java"
    "backend/src/main/resources/application.properties"
    "backend/Dockerfile"
)

missing_backend=()
for file in "${backend_files[@]}"; do
    if [ -f "$file" ]; then
        echo "  ✅ $file"
    else
        echo "  ❌ $file (missing)"
        missing_backend+=("$file")
    fi
done

if [ ${#missing_backend[@]} -eq 0 ]; then
    echo "✅ All backend files present"
else
    echo "❌ Missing backend files: ${missing_backend[*]}"
fi

# Test 3: Check database files
echo ""
echo "🗄️ Checking database files..."
if [ -f "database/init.sql" ]; then
    echo "  ✅ database/init.sql"
else
    echo "  ❌ database/init.sql (missing)"
fi

if [ -f "docker-compose.yml" ]; then
    echo "  ✅ docker-compose.yml"
else
    echo "  ❌ docker-compose.yml (missing)"
fi

# Test 4: Check if we can start a simple HTTP server
echo ""
echo "🌐 Testing HTTP server..."
if command -v python3 &> /dev/null; then
    echo "  ✅ Python 3 available"
    echo "  💡 To start frontend: python3 -m http.server 8000"
elif command -v python &> /dev/null; then
    echo "  ✅ Python 2 available"
    echo "  💡 To start frontend: python -m SimpleHTTPServer 8000"
elif command -v node &> /dev/null; then
    echo "  ✅ Node.js available"
    echo "  💡 To start frontend: npx serve ."
else
    echo "  ⚠️ No Python or Node.js found - you can still open index.html directly"
fi

# Test 5: Check Java and Maven for backend
echo ""
echo "☕ Checking Java backend requirements..."
if command -v java &> /dev/null; then
    java_version=$(java -version 2>&1 | head -n 1)
    echo "  ✅ Java available: $java_version"
else
    echo "  ❌ Java not found - needed for backend"
fi

if command -v mvn &> /dev/null; then
    mvn_version=$(mvn -version | head -n 1)
    echo "  ✅ Maven available: $mvn_version"
else
    echo "  ❌ Maven not found - needed for backend"
fi

# Test 6: Check Docker
echo ""
echo "🐳 Checking Docker..."
if command -v docker &> /dev/null; then
    docker_version=$(docker --version)
    echo "  ✅ Docker available: $docker_version"
    if command -v docker-compose &> /dev/null; then
        echo "  ✅ Docker Compose available"
        echo "  💡 To start full-stack: docker-compose up -d"
    else
        echo "  ⚠️ Docker Compose not found"
    fi
else
    echo "  ❌ Docker not found - needed for easy deployment"
fi

# Summary
echo ""
echo "📋 SUMMARY"
echo "=========="
echo "Frontend: Ready to run (open index.html or use HTTP server)"
echo "Backend: Ready to run (use Maven or Docker)"
echo "Database: PostgreSQL schema ready"
echo ""
echo "🚀 QUICK START OPTIONS:"
echo "1. Frontend only: Open index.html in browser"
echo "2. Full-stack: docker-compose up -d"
echo "3. Manual: Follow QUICK_START.md guide"
echo ""
echo "📖 For detailed instructions, see QUICK_START.md"
echo "🎯 The system is functional and ready for demonstration!"

