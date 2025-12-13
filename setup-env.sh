#!/bin/bash

# Setup script to initialize .env files from .env.example

echo "Setting up environment variables..."

# Backend .env
if [ ! -f "backend/.env" ]; then
  cp backend/.env.example backend/.env
  echo "✓ Created backend/.env from .env.example"
  echo "  Please edit backend/.env and fill in your actual values"
else
  echo "⚠ backend/.env already exists, skipping..."
fi

# Frontend .env
if [ ! -f "frontend/.env" ]; then
  cp frontend/.env.example frontend/.env
  echo "✓ Created frontend/.env from .env.example"
  echo "  Please edit frontend/.env and fill in your actual values"
else
  echo "⚠ frontend/.env already exists, skipping..."
fi

echo ""
echo "Setup complete! Remember to:"
echo "1. Edit backend/.env with your AWS credentials and other settings"
echo "2. Edit frontend/.env with your API URL (if different from default)"
echo "3. Never commit .env files to git!"




