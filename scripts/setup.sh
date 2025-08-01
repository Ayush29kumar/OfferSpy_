#!/bin/bash
# scripts/setup.sh - Complete Setup Script

set -e  # Exit on any error

echo "🚀 Setting up OfferSpy Application..."

# Check if required tools are installed
check_prerequisites() {
    echo "📋 Checking prerequisites..."
    
    # Check Node.js
    if ! command -v node &> /dev/null; then
        echo "❌ Node.js is not installed. Please install Node.js 18 or later."
        exit 1
    fi
    
    # Check Python
    if ! command -v python3 &> /dev/null; then
        echo "❌ Python 3 is not installed. Please install Python 3.9 or later."
        exit 1
    fi
    
    # Check MongoDB
    if ! command -v mongod &> /dev/null; then
        echo "⚠️  MongoDB is not installed locally. Using Docker or Atlas connection..."
    fi
    
    # Check Docker (optional)
    if command -v docker &> /dev/null; then
        echo "✅ Docker found - you can use docker-compose for full setup"
    fi
    
    echo "✅ Prerequisites check completed"
}

# Create environment file
setup_environment() {
    echo "🔧 Setting up environment variables..."
    
    if [ ! -f .env ]; then
        cp .env.example .env 2>/dev/null || {
            cat > .env << EOL
# Environment Variables
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:3000

# Database
MONGODB_URI=mongodb://localhost:27017/offerspy

# JWT Secret (CHANGE THIS IN PRODUCTION!)
JWT_SECRET=$(openssl rand -base64 32)

# Cloudinary (Sign up at cloudinary.com)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# AI Service
AI_SERVICE_URL=http://localhost:5001

# Optional Services
REDIS_URL=redis://localhost:6379
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
EOL
        }
        
        echo "📝 Created .env file. Please update with your actual values:"
        echo "   - Cloudinary credentials (required for image uploads)"
        echo "   - MongoDB URI (if using Atlas)"
        echo "   - Email credentials (optional)"
    fi
}

# Install dependencies
install_dependencies() {
    echo "📦 Installing dependencies..."
    
    # Backend dependencies
    echo "Installing backend dependencies..."
    cd server
    npm install
    cd ..
    
    # Frontend dependencies
    echo "Installing frontend dependencies..."
    cd client
    npm install
    cd ..
    
    # AI service dependencies
    echo "Installing AI service dependencies..."
    cd ai-service
    python3 -m venv venv
    source venv/bin/activate
    pip install -r requirements.txt
    deactivate
    cd ..
    
    echo "✅ All dependencies installed"
}

# Setup database
setup_database() {
    echo "🗄️ Setting up database..."
    
    # Check if MongoDB is running
    if pgrep mongod > /dev/null; then
        echo "✅ MongoDB is running"
    else
        echo "⚠️  Starting MongoDB with Docker..."
        docker run -d --name offerspy-mongo -p 27017:27017 mongo:6.0
        sleep 5
    fi
    
    # Run database initialization
    echo "Initializing database..."
    cd server
    node ../scripts/seed-data.js
    cd ..
    
    echo "✅ Database setup completed"
}

# Create startup scripts
create_scripts() {
    echo "📄 Creating startup scripts..."
    
    # Development startup script
    cat > start-dev.sh << 'EOL'
#!/bin/bash
echo "🚀 Starting OfferSpy in Development Mode..."

# Start MongoDB (if using local)
if ! pgrep mongod > /dev/null; then
    echo "Starting MongoDB..."
    mongod --fork --syslog
fi

# Start Redis (optional)
if command -v redis-server &> /dev/null && ! pgrep redis-server > /dev/null; then
    echo "Starting Redis..."
    redis-server --daemonize yes
fi

# Function to cleanup on exit
cleanup() {
    echo "🛑 Shutting down services..."
    pkill -f "node.*server"
    pkill -f "python.*ai-service"
    pkill -f "npm start"
    exit 0
}

trap cleanup SIGINT SIGTERM

# Start AI service
echo "Starting AI service..."
cd ai-service
source venv/bin/activate
python app.py &
AI_PID=$!
cd ..

# Start backend
echo "Starting backend API..."
cd server
npm run dev &
API_PID=$!
cd ..

# Start frontend
echo "Starting frontend..."
cd client
npm start &
FRONTEND_PID=$!
cd ..

echo "✅ All services started!"
echo "🌐 Frontend: http://localhost:3000"
echo "🔧 Backend API: http://localhost:5000"
echo "🤖 AI Service: http://localhost:5001"
echo ""
echo "Press Ctrl+C to stop all services"

# Wait for any service to exit
wait
EOL

    chmod +x start-dev.sh
    
    # Production startup script
    cat > start-prod.sh << 'EOL'
#!/bin/bash
echo "🚀 Starting OfferSpy in Production Mode..."

# Set production environment
export NODE_ENV=production

# Start with PM2 (process manager)
if ! command -v pm2 &> /dev/null; then
    echo "Installing PM2..."
    npm install -g pm2
fi

# Start AI service
echo "Starting AI service..."
cd ai-service
source venv/bin/activate
pm2 start app.py --name "offerspy-ai" --interpreter python
cd ..

# Start backend API
echo "Starting backend API..."
cd server
pm2 start app.js --name "offerspy-api"
cd ..

# Build and serve frontend
echo "Building frontend..."
cd client
npm run build
pm2 serve build 3000 --name "offerspy-frontend" --spa
cd ..

echo "✅ All services started with PM2!"
echo "View status: pm2 status"
echo "View logs: pm2 logs"
echo "Stop all: pm2 stop all"
EOL

    chmod +x start-prod.sh
    
    echo "✅ Startup scripts created"
}

# Run main setup
main() {
    check_prerequisites
    setup_environment
    install_dependencies
    setup_database
    create_scripts
    
    echo ""
    echo "🎉 Setup completed successfully!"
    echo ""
    echo "Next steps:"
    echo "1. Update .env file with your Cloudinary credentials"
    echo "2. Run './start-dev.sh' to start in development mode"
    echo "3. Visit http://localhost:3000 to see your app"
    echo ""
    echo "For production deployment:"
    echo "1. Update environment variables for production"
    echo "2. Run './start-prod.sh' to start with PM2"
    echo ""
    echo "🐳 Or use Docker: docker-compose up -d"
}

# Run setup if script is executed directly
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    main "$@"
fi
