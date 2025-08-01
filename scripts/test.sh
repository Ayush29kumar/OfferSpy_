#!/bin/bash

# scripts/test.sh - Testing Script

set -e

echo "🧪 Running OfferSpy Test Suite..."

# Backend tests
echo "Testing Backend API..."
cd server
npm test || { echo "Backend tests failed"; exit 1; }
cd ..

# Frontend tests
echo "Testing Frontend..."
cd client
npm test -- --coverage --watchAll=false || { echo "Frontend tests failed"; exit 1; }
cd ..

# AI Service tests
echo "Testing AI Service..."
cd ai-service
python -m pytest tests/ -v || { echo "AI Service tests failed"; exit 1; }
cd ..

# Integration tests
echo "Running Integration Tests..."
npm run test:integration || { echo "Integration tests failed"; exit 1; }

# Success message
echo "✅ All tests passed successfully!"

exit 0
