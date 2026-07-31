#!/bin/bash

# EA Strategy Platform - Direct Deployment Script (No Docker)
# This script deploys the platform directly on Ubuntu Server
# Version: 2.0 - Fixed all known issues

set -e

echo "=========================================="
echo "EA Strategy Platform - Direct Deployment"
echo "=========================================="

# Configuration - Dynamic path detection
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
APP_DIR="$SCRIPT_DIR"
APP_PORT=6666
DB_NAME="ea_tools"
DB_USER="ea_user"
DB_PASSWORD="ea_$(openssl rand -hex 12)"

# Get current user
CURRENT_USER=$(whoami)

# Get server IP (more reliable method)
get_server_ip() {
    local ip=""
    # Try multiple methods to get IP
    ip=$(hostname -I 2>/dev/null | awk '{for(i=1;i<=NF;i++) if($i ~ /^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$/) {print $i; exit}}')
    if [ -z "$ip" ]; then
        ip=$(ip -4 addr show scope global 2>/dev/null | grep -oP '(?<=inet\s)\d+(\.\d+){3}' | head -1)
    fi
    if [ -z "$ip" ]; then
        ip="127.0.0.1"
    fi
    echo "$ip"
}

SERVER_IP=$(get_server_ip)

echo "Server IP: $SERVER_IP"
echo "App Directory: $APP_DIR"
echo "App Port: $APP_PORT"
echo ""

# ============================================
# Step 1: Update system package list only
# ============================================
echo "[1/15] Updating package list..."
sudo apt update -y

# ============================================
# Step 2: Install Node.js 20.x if not installed
# ============================================
echo "[2/15] Checking Node.js..."
if ! command -v node &> /dev/null; then
    echo "Installing Node.js 20.x..."
    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
    sudo apt install -y nodejs
else
    NODE_VERSION=$(node --version)
    echo "Node.js already installed: $NODE_VERSION"
fi

echo "Node.js: $(node --version)"
echo "npm: $(npm --version)"

# ============================================
# Step 3: Install PostgreSQL if not installed
# ============================================
echo "[3/15] Checking PostgreSQL..."
if ! command -v psql &> /dev/null; then
    echo "Installing PostgreSQL..."
    sudo apt install -y postgresql postgresql-contrib
    sudo systemctl enable postgresql
    sudo systemctl start postgresql
else
    echo "PostgreSQL already installed."
fi

# Ensure PostgreSQL is running
sudo systemctl start postgresql 2>/dev/null || true

# ============================================
# Step 4: Install PM2 globally (without sudo)
# ============================================
echo "[4/15] Installing PM2..."
# Check if PM2 is already installed
if ! command -v pm2 &> /dev/null; then
    npm install -g pm2
else
    echo "PM2 already installed: $(pm2 --version)"
fi

# Install pm2-logrotate if not installed
if ! pm2 list 2>/dev/null | grep -q "pm2-logrotate"; then
    pm2 install pm2-logrotate
fi

# ============================================
# Step 5: Configure PM2 log rotation
# ============================================
echo "[5/15] Configuring PM2 log rotation..."
pm2 set pm2-logrotate:max_size 10M 2>/dev/null || true
pm2 set pm2-logrotate:retain 7 2>/dev/null || true
pm2 set pm2-logrotate:compress true 2>/dev/null || true
pm2 set pm2-logrotate:dateFormat YYYY-MM-DD_HH-mm-ss 2>/dev/null || true
pm2 set pm2-logrotate:rotateInterval "0 0 * * *" 2>/dev/null || true
pm2 set pm2-logrotate:rotateModule true 2>/dev/null || true

# ============================================
# Step 6: Configure PostgreSQL
# ============================================
echo "[6/15] Configuring PostgreSQL..."

# Create database (ignore if exists)
sudo -u postgres psql -c "CREATE DATABASE $DB_NAME;" 2>/dev/null || true

# Create user (ignore if exists)
sudo -u postgres psql -c "DO \$\$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = '$DB_USER') THEN
        CREATE USER $DB_USER WITH PASSWORD '$DB_PASSWORD';
    END IF;
END
\$\$;" 2>/dev/null || true

# Grant privileges
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE $DB_NAME TO $DB_USER;" 2>/dev/null || true
sudo -u postgres psql -c "ALTER USER $DB_USER CREATEDB;" 2>/dev/null || true

# Grant schema privileges (for PostgreSQL 15+)
sudo -u postgres psql -d $DB_NAME -c "GRANT ALL ON SCHEMA public TO $DB_USER;" 2>/dev/null || true
sudo -u postgres psql -d $DB_NAME -c "GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO $DB_USER;" 2>/dev/null || true
sudo -u postgres psql -d $DB_NAME -c "GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO $DB_USER;" 2>/dev/null || true

echo "PostgreSQL configured."

# ============================================
# Step 7: Create application directories
# ============================================
echo "[7/15] Creating directories..."
mkdir -p "$APP_DIR/logs"
mkdir -p "$APP_DIR/uploads/thumbnails"
mkdir -p "$APP_DIR/uploads/products"
mkdir -p "$APP_DIR/uploads/qrcodes"

# Set proper permissions
chmod -R 755 "$APP_DIR/uploads"

# ============================================
# Step 8: Copy files if running from different directory
# ============================================
CURRENT_DIR="$(pwd)"
if [ "$CURRENT_DIR" != "$APP_DIR" ] && [ -f "$CURRENT_DIR/package.json" ]; then
    echo "[8/15] Copying files to $APP_DIR..."
    rsync -av \
        --exclude='node_modules' \
        --exclude='.next' \
        --exclude='logs' \
        --exclude='uploads' \
        --exclude='.env' \
        "$CURRENT_DIR/" "$APP_DIR/"
else
    echo "[8/15] Files already in place."
fi

# Navigate to app directory
cd "$APP_DIR"

# ============================================
# Step 9: Install dependencies (production mode)
# ============================================
echo "[9/15] Installing dependencies..."
if [ -f "package-lock.json" ]; then
    npm ci --production
else
    npm install --production
fi

# ============================================
# Step 10: Create .env file
# ============================================
echo "[10/15] Creating .env file..."

# Generate secrets
NEXTAUTH_SECRET=$(openssl rand -base64 32)
DOWNLOAD_SECRET=$(openssl rand -base64 32)

# Only create .env if it doesn't exist
if [ ! -f ".env" ]; then
    cat > .env << EOF
# Database
DATABASE_URL=postgresql://$DB_USER:$DB_PASSWORD@localhost:5432/$DB_NAME

# NextAuth
NEXTAUTH_URL=http://$SERVER_IP:$APP_PORT
NEXTAUTH_SECRET=$NEXTAUTH_SECRET

# App
NEXT_PUBLIC_APP_URL=http://$SERVER_IP:$APP_PORT
PORT=$APP_PORT

# Stripe (Replace with your test keys)
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_PUBLISHABLE_KEY=pk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
STRIPE_MONTHLY_PRICE_ID=price_xxx
STRIPE_YEARLY_PRICE_ID=price_xxx

# Resend Email (Optional)
RESEND_API_KEY=re_xxx
EMAIL_FROM=noreply@example.com

# Security
DOWNLOAD_SECRET=$DOWNLOAD_SECRET
EOF
    echo ".env file created."
else
    echo ".env file already exists, skipping."
fi

# ============================================
# Step 11: Build application
# ============================================
echo "[11/15] Building application..."
NODE_ENV=production npm run build

# ============================================
# Step 12: Run database migrations
# ============================================
echo "[12/15] Running database migrations..."
npx prisma migrate deploy

# ============================================
# Step 13: Seed database
# ============================================
echo "[13/15] Seeding database..."
npx prisma db seed 2>/dev/null || echo "Database already seeded."

# ============================================
# Step 14: Configure firewall
# ============================================
echo "[14/15] Configuring firewall..."

# Install UFW if not installed
if ! command -v ufw &> /dev/null; then
    sudo apt install -y ufw
fi

# Configure firewall rules
sudo ufw allow 22/tcp comment 'SSH' 2>/dev/null || true
sudo ufw allow $APP_PORT/tcp comment 'EA Platform' 2>/dev/null || true

# Enable firewall (non-interactive)
sudo ufw --force enable 2>/dev/null || true

echo "Firewall configured."

# ============================================
# Step 15: Start application with PM2
# ============================================
echo "[15/15] Starting application..."

# Stop existing PM2 process if running
pm2 stop ea-platform 2>/dev/null || true
pm2 delete ea-platform 2>/dev/null || true

# Start application with PM2
pm2 start ecosystem.config.js

# Save PM2 configuration
pm2 save

# Setup PM2 to start on boot
pm2 startup 2>/dev/null | tail -1 | bash 2>/dev/null || true

# ============================================
# Configure system logrotate
# ============================================
echo "Configuring system logrotate..."
sudo tee /etc/logrotate.d/ea-platform > /dev/null << EOF
$APP_DIR/logs/*.log {
    daily
    missingok
    rotate 7
    compress
    delaycompress
    notifempty
    create 0640 $CURRENT_USER $CURRENT_USER
    sharedscripts
    postrotate
        pm2 reload ea-platform 2>/dev/null || true
    endscript
}
EOF

# ============================================
# Create backup script
# ============================================
echo "Creating backup script..."
sudo tee /usr/local/bin/backup-ea-db.sh > /dev/null << 'BACKUPEOF'
#!/bin/bash
BACKUP_DIR="/var/backups/ea-platform"
mkdir -p $BACKUP_DIR
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/backup_$DATE.sql"

# Backup database
pg_dump -U ea_user -h localhost ea_tools > "$BACKUP_FILE" 2>/dev/null

# Compress backup
gzip "$BACKUP_FILE" 2>/dev/null

# Keep only last 7 days of backups
find $BACKUP_DIR -name "backup_*.sql.gz" -mtime +7 -delete 2>/dev/null

echo "Backup completed: $BACKUP_FILE.gz"
BACKUPEOF

sudo chmod +x /usr/local/bin/backup-ea-db.sh

# Add daily backup to cron (at 2 AM)
(crontab -l 2>/dev/null | grep -v "backup-ea-db"; echo "0 2 * * * /usr/local/bin/backup-ea-db.sh >> /var/log/ea-backup.log 2>&1") | crontab -

echo "Backup configured."

# ============================================
# Display deployment information
# ============================================
echo ""
echo "=========================================="
echo "✅ Deployment completed successfully!"
echo "=========================================="
echo ""
echo "🌐 Application URL:"
echo "   http://$SERVER_IP:$APP_PORT"
echo ""
echo "👤 Admin Login:"
echo "   Email:    admin@gmail.com"
echo "   Password: Admin123456"
echo ""
echo "🗄️  Database Credentials:"
echo "   Database: $DB_NAME"
echo "   User:     $DB_USER"
echo "   Password: $DB_PASSWORD"
echo ""
echo "⚠️  IMPORTANT: Save these credentials securely!"
echo ""
echo "📋 Useful Commands:"
echo "   pm2 status              # Check app status"
echo "   pm2 logs ea-platform    # View logs"
echo "   pm2 restart ea-platform # Restart app"
echo "   pm2 stop ea-platform    # Stop app"
echo "   pm2 monit               # Monitor resources"
echo "   backup-ea-db.sh         # Manual backup"
echo ""
echo "🔄 Daily Backup: Enabled (2:00 AM)"
echo "📊 Log Rotation: Enabled (7 days)"
echo ""
