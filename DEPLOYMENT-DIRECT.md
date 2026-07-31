# EA Strategy Platform - Direct Deployment Guide (No Docker)

## Overview

This guide explains how to deploy the EA Strategy Platform directly on Ubuntu Server without Docker.

**Stack:**
- Node.js + Next.js (Application)
- PostgreSQL (Database)
- PM2 (Process Manager)
- Port: 6666

---

## Quick Deployment

### Step 1: Upload Files

Upload the project to your server:

```bash
# Using SCP
scp -r ./ea-tools-v2 user@your-server-ip:/home/user/

# Or using Git
git clone <your-repo-url> ea-tools-v2
```

### Step 2: Run Deployment Script

```bash
cd ea-tools-v2
chmod +x deploy-direct.sh
./deploy-direct.sh
```

The script will:
1. Install Node.js 20.x (if not installed)
2. Install PostgreSQL (if not installed)
3. Install PM2 (if not installed)
4. Configure PostgreSQL database
5. Create `.env` file with random secrets
6. Build the application
7. Run database migrations
8. Seed initial data
9. Start the application with PM2

### Step 3: Access the Application

Open your browser:
```
http://your-server-ip:6666
```

Default admin login:
- Email: `admin@gmail.com`
- Password: `Admin123456`

---

## Manual Deployment

If you prefer to deploy manually:

### Step 1: Install Dependencies

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 20.x
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Install PostgreSQL
sudo apt install -y postgresql postgresql-contrib
sudo systemctl enable postgresql
sudo systemctl start postgresql

# Install PM2
sudo npm install -g pm2
```

### Step 2: Configure PostgreSQL

```bash
# Access PostgreSQL
sudo -u postgres psql

# Run these SQL commands:
CREATE DATABASE ea_tools;
CREATE USER ea_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE ea_tools TO ea_user;
ALTER USER ea_user CREATEDB;
\q
```

### Step 3: Configure Environment

```bash
cd /home/user/ea-tools-v2
cp .env.example .env
nano .env
```

Update `.env`:
```env
# Database
DATABASE_URL=postgresql://ea_user:your_secure_password@localhost:5432/ea_tools

# NextAuth
NEXTAUTH_URL=http://your-server-ip:6666
NEXTAUTH_SECRET=your-random-secret-min-32-chars

# App
NEXT_PUBLIC_APP_URL=http://your-server-ip:6666
PORT=6666

# Stripe (get from https://dashboard.stripe.com)
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_PUBLISHABLE_KEY=pk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
STRIPE_MONTHLY_PRICE_ID=price_xxx
STRIPE_YEARLY_PRICE_ID=price_xxx

# Brevo Transactional Email (Optional, get from https://www.brevo.com)
BREVO_API_KEY=xkeysib_xxx
EMAIL_FROM="EA Hub <noreply@example.com>"
BREVO_SENDER_NAME=EA Hub

# Security
DOWNLOAD_SECRET=your-random-secret-for-tokens
```

### Step 4: Build and Start

```bash
# Install dependencies
npm install

# Build application
npm run build

# Run database migrations
npx prisma migrate deploy

# Seed initial data
npx prisma db seed

# Create logs directory
mkdir -p logs

# Start with PM2
pm2 start ecosystem.config.js

# Save PM2 configuration
pm2 save

# Setup auto-start on boot
pm2 startup
```

---

## PM2 Commands

```bash
# Check status
pm2 status

# View logs
pm2 logs ea-platform

# Restart application
pm2 restart ea-platform

# Stop application
pm2 stop ea-platform

# Delete application
pm2 delete ea-platform

# Monitor resources
pm2 monit

# Reload (zero-downtime restart)
pm2 reload ea-platform
```

---

## Database Management

### Backup Database

```bash
pg_dump -U ea_user -h localhost ea_tools > backup_$(date +%Y%m%d).sql
```

### Restore Database

```bash
psql -U ea_user -h localhost ea_tools < backup_file.sql
```

### Access Database Directly

```bash
psql -U ea_user -h localhost ea_tools
```

---

## Updating the Application

When you have new code:

```bash
# Navigate to app directory
cd /home/user/ea-tools-v2

# Pull latest code
git pull

# Install new dependencies (if any)
npm install

# Rebuild application
npm run build

# Run new migrations (if any)
npx prisma migrate deploy

# Restart application
pm2 restart ea-platform
```

---

## Troubleshooting

### Application won't start

```bash
# Check PM2 logs
pm2 logs ea-platform

# Check if port is in use
sudo lsof -i :6666

# Restart PM2 daemon
pm2 kill
pm2 start ecosystem.config.js
```

### Database connection error

```bash
# Check PostgreSQL status
sudo systemctl status postgresql

# Restart PostgreSQL
sudo systemctl restart postgresql

# Test connection
psql -U ea_user -h localhost ea_tools
```

### Permission issues

```bash
# Fix upload directory permissions
chmod -R 755 uploads/
chown -R $USER:$USER uploads/
```

### Port already in use

```bash
# Find process using port 6666
sudo lsof -i :6666

# Kill the process
sudo kill -9 <PID>
```

---

## Monitoring

### Check Application Status

```bash
pm2 status
```

### View Resource Usage

```bash
pm2 monit
```

### Check Disk Space

```bash
df -h
```

### Check Memory Usage

```bash
free -h
```

---

## Security Recommendations

1. **Change default admin password** after first login
2. **Use strong database password**
3. **Keep system updated**: `sudo apt update && sudo apt upgrade`
4. **Enable firewall**: `sudo ufw enable`
5. **Allow only necessary ports**: `sudo ufw allow 6666`
6. **Regular backups**: Set up automated database backups

---

## Initial Setup Checklist

After deployment:

- [ ] Login with admin account
- [ ] Change admin password
- [ ] Configure Stripe keys in Settings
- [ ] Upload WeChat QR code in Settings
- [ ] Create STAFF accounts
- [ ] Add product categories
- [ ] Add product tags
- [ ] Upload EA products
- [ ] Test download flow
- [ ] Test payment flow (with Stripe test keys)

---

## Support

If you encounter issues:
1. Check PM2 logs: `pm2 logs ea-platform`
2. Check this guide for common solutions
3. Create an issue in the repository
