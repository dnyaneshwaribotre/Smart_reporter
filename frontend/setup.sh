#!/bin/bash
# ============================================
# Swachhata Frontend Setup Script
# ============================================

echo "⚛️  Setting up Swachhata Frontend..."

# Check Node
if ! command -v node &>/dev/null; then
    echo "❌ Node.js not found. Please install Node.js 18+"
    exit 1
fi

echo "Node version: $(node --version)"
echo "NPM version: $(npm --version)"

# Install dependencies
echo "📥 Installing npm packages..."
npm install

echo ""
echo "✅ Frontend setup complete!"
echo ""
echo "🚀 Start the dev server with:"
echo "   npm start"
echo ""
echo "📌 App running at: http://localhost:3000"
echo ""
echo "📝 Make sure the Django backend is running at http://localhost:8000"
