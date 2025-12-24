#!/bin/bash

# LinkedIn Scraper - Quick Start Script
# This script helps you set up and run the LinkedIn scraper

set -e

echo "╔════════════════════════════════════════════╗"
echo "║   LinkedIn Scraper - Setup & Quick Start  ║"
echo "╚════════════════════════════════════════════╝"
echo ""

# Check Node.js installation
echo "Checking Node.js installation..."
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 16+ from https://nodejs.org/"
    exit 1
fi

NODE_VERSION=$(node --version)
echo "✓ Node.js $NODE_VERSION detected"
echo ""

# Install dependencies
echo "Installing dependencies..."
npm install
echo "✓ Dependencies installed"
echo ""

# Setup environment file
if [ ! -f .env ]; then
    echo "Setting up environment configuration..."
    cp .env.example .env
    echo "✓ Created .env file"
    echo ""
    echo "⚠️  IMPORTANT: Please edit .env file and add your LinkedIn cookies!"
    echo ""
    echo "To get your cookies:"
    echo "1. Log in to LinkedIn in your browser"
    echo "2. Open Developer Tools (F12)"
    echo "3. Go to Application/Storage → Cookies → https://www.linkedin.com"
    echo "4. Copy values for 'li_at' and 'JSESSIONID'"
    echo "5. Paste them into .env file"
    echo ""
    read -p "Press Enter after updating .env file..."
else
    echo "✓ .env file already exists"
fi

echo ""
echo "Setup complete! You can now run:"
echo ""
echo "Company scraping:"
echo "  node src/index.js --type=company --url=YOUR_COMPANY_URL"
echo ""
echo "Profile scraping:"
echo "  node src/index.js --type=profile --url=YOUR_PROFILE_URL"
echo ""
echo "For more options, see README.md"
echo ""
