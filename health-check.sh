#!/bin/bash

echo "🔍 Checking Crypto Income Tracker services..."
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker and try again."
    exit 1
fi

echo "✅ Docker is running"

# Check if services are up
if ! docker compose ps | grep -q "Up"; then
    echo "❌ Services are not running. Start them with: docker compose up --build"
    exit 1
fi

echo "✅ Docker Compose services are running"

# Check PostgreSQL
echo ""
echo "Testing PostgreSQL connection..."
if docker compose exec -T postgres pg_isready -U tracker > /dev/null 2>&1; then
    echo "✅ PostgreSQL is ready"
else
    echo "❌ PostgreSQL is not responding"
    exit 1
fi

# Check backend API
echo ""
echo "Testing Backend API..."
if curl -s http://localhost:3001/api/health > /dev/null 2>&1; then
    echo "✅ Backend API is responding (http://localhost:3001)"
else
    echo "❌ Backend API is not responding"
    echo "   Check logs with: docker compose logs backend"
    exit 1
fi

# Check frontend
echo ""
echo "Testing Frontend..."
if curl -s http://localhost:3000 > /dev/null 2>&1; then
    echo "✅ Frontend is responding (http://localhost:3000)"
else
    echo "❌ Frontend is not responding"
    echo "   Check logs with: docker compose logs frontend"
    exit 1
fi

echo ""
echo "🎉 All services are healthy!"
echo ""
echo "Access the application at: http://localhost:3000"
echo "View logs with: docker compose logs -f"
