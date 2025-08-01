#!/bin/bash
# scripts/deploy.sh - Production Deployment Script

set -e

echo "🚀 Deploying OfferSpy to Production..."

DEPLOY_DIR="/var/www/offerspy"
BACKUP_DIR="/var/backups/offerspy"
SERVICE_NAME="offerspy"

# Create deployment directory
sudo mkdir -p $DEPLOY_DIR
sudo mkdir -p $BACKUP_DIR

# Backup current deployment
if [ -d "$DEPLOY_DIR/current" ]; then
    echo "📦 Creating backup..."
    sudo cp -r $DEPLOY_DIR/current $BACKUP_DIR/backup-$(date +%Y%m%d-%H%M%S)
fi

# Clone/update repository
echo "📥 Updating code..."
if [ -d "$DEPLOY_DIR/current" ]; then
    cd $DEPLOY_DIR/current
    sudo git pull origin main
else
    sudo git clone https://github.com/your-username/offerspy.git $DEPLOY_DIR/current
    cd $DEPLOY_DIR/current
fi

# Copy production environment file
sudo cp .env.production .env

# Install dependencies
echo "📦 Installing dependencies..."
cd server && sudo npm ci --production
cd ../client && sudo npm ci && sudo npm run build
cd ../ai-service && sudo pip install -r requirements.txt

# Database migration (if needed)
echo "🗄️ Running database migrations..."
cd ../server
sudo node ../scripts/migrate.js

# Restart services
echo "🔄 Restarting services..."
sudo systemctl restart nginx
sudo pm2 restart all

# Health check
echo "🏥 Running health checks..."
sleep 10

if curl -f http://localhost:5000/health > /dev/null 2>&1; then
    echo "✅ Backend health check passed"
else
    echo "❌ Backend health check failed"
    exit 1
fi

if curl -f http://localhost:3000 > /dev/null 2>&1; then
    echo "✅ Frontend health check passed"
else
    echo "❌ Frontend health check failed"
    exit 1
fi

echo "🎉 Deployment completed successfully!"
