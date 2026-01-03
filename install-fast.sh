#!/bin/bash

# Fast installation script for Tneen Laptops Store
# This script checks for the fastest available package manager and uses it

echo "🚀 Fast Installation for Tneen Laptops Store"
echo ""

# Check for pnpm (fastest)
if command -v pnpm &> /dev/null; then
    echo "✅ Found pnpm - Using pnpm (fastest option)"
    pnpm install
    echo ""
    echo "✅ Installation complete! Run 'pnpm dev' to start the server"
    exit 0
fi

# Check for yarn
if command -v yarn &> /dev/null; then
    echo "✅ Found yarn - Using yarn"
    yarn install
    echo ""
    echo "✅ Installation complete! Run 'yarn dev' to start the server"
    exit 0
fi

# Fallback to npm
if command -v npm &> /dev/null; then
    echo "✅ Using npm (with optimizations from .npmrc)"
    npm install
    echo ""
    echo "✅ Installation complete! Run 'npm run dev' to start the server"
    echo ""
    echo "💡 Tip: Install pnpm for faster installs: npm install -g pnpm"
    exit 0
fi

echo "❌ No package manager found. Please install Node.js and npm first."
exit 1

