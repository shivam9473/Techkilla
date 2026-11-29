#!/usr/bin/env bash
# ==============================================================================
# TechKilla AI Automation Agency - Deployment Script (Bash)
# ==============================================================================

set -e

echo "=================================================================="
echo "         TECHKILLA AI - PRODUCTION DEPLOYMENT & STARTUP           "
echo "=================================================================="

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# 1. Setup .env
if [ ! -f .env ]; then
    echo "==> Creating .env from .env.example..."
    cp .env.example .env
fi

# 2. Check Node
if ! command -v node >/dev/null 2>&1; then
    echo "Error: Node.js is not installed." >&2
    exit 1
fi

echo "==> Node.js version: $(node -v)"

# 3. Install dependencies
cd backend
if [ ! -d "node_modules" ]; then
    echo "==> Installing backend dependencies..."
    npm install
fi

# 4. Run tests
echo "==> Running automated verification tests..."
npm test

# 5. Start Server
echo "🚀 Starting TechKilla Backend Engine on http://localhost:5000..."
npm start
