# Deployment Checklist

## Pre-Deployment

### Environment Setup
- [ ] Docker and Docker Compose installed
- [ ] `.env` file created from `.env.example`
- [ ] Arbitrum RPC URL configured (recommended: private endpoint)
- [ ] START_BLOCK configured (optional, for faster initial indexing)
- [ ] Sufficient disk space (minimum 2GB, recommended 5GB+)
- [ ] Ports 3000, 3001, and 5432 are available

### Security
- [ ] Change default PostgreSQL credentials in production
- [ ] Configure firewall rules (only expose 3000 publicly if needed)
- [ ] Set up SSL/TLS for production
- [ ] Implement rate limiting on API endpoints
- [ ] Add authentication if required

### Infrastructure
- [ ] Server/VM provisioned with adequate resources:
  - CPU: 2+ cores
  - RAM: 4GB+ recommended
  - Storage: 10GB+ recommended
- [ ] Backup strategy defined
- [ ] Monitoring tools configured
- [ ] Log aggregation set up

## Deployment Steps

### 1. Clone/Transfer Project
```bash
# If from Git
git clone <repository-url>
cd crypto-income-tracker

# If from archive
unzip crypto-income-tracker.zip
cd crypto-income-tracker
```

### 2. Configure Environment
```bash
cp .env.example .env
nano .env  # Edit with your RPC URL and settings
```

### 3. Build and Start
```bash
# Start services
docker compose up --build -d

# Verify services are running
docker compose ps

# Check logs
docker compose logs -f
```

### 4. Verify Deployment
```bash
# Check backend health
curl http://localhost:3001/api/health

# Check frontend access
curl http://localhost:3000

# Verify database
docker exec -it crypto-tracker-db psql -U tracker -d crypto_tracker -c "\dt"
```

### 5. Test with Sample Data
- [ ] Access frontend at http://localhost:3000
- [ ] Test with known wallet address
- [ ] Verify indexing completes successfully
- [ ] Check data accuracy

## Post-Deployment

### Monitoring
- [ ] Set up health check monitoring
- [ ] Configure log rotation
- [ ] Set up disk space alerts
- [ ] Monitor RPC endpoint usage
- [ ] Track indexing performance

### Maintenance
- [ ] Schedule regular backups
- [ ] Document incident response procedures
- [ ] Create runbook for common issues
- [ ] Set up automated restart on failure

### Optimization
- [ ] Consider adding Redis cache for repeated queries
- [ ] Optimize START_BLOCK based on historical data
- [ ] Consider implementing background job queue for indexing
- [ ] Add database connection pooling if needed

## Production Hardening

### Docker Compose Adjustments

Create `docker-compose.prod.yml`:

```yaml
version: '3.8'

services:
  postgres:
    restart: unless-stopped
    environment:
      POSTGRES_USER: ${DB_USER}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
      POSTGRES_DB: ${DB_NAME}
    volumes:
      - postgres_data:/var/lib/postgresql/data

  backend:
    restart: unless-stopped
    environment:
      NODE_ENV: production
      DATABASE_URL: postgresql://${DB_USER}:${DB_PASSWORD}@postgres:5432/${DB_NAME}
    # Remove volume mounts for production

  frontend:
    restart: unless-stopped
    # Consider building static files and serving with nginx

volumes:
  postgres_data:
    driver: local
```

### Nginx Reverse Proxy (Optional)

If you want to expose via domain:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

### Backup Script

Create `backup.sh`:

```bash
#!/bin/bash
BACKUP_DIR="/backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

# Backup database
docker exec crypto-tracker-db pg_dump -U tracker crypto_tracker | gzip > $BACKUP_DIR/db_backup_$TIMESTAMP.sql.gz

# Rotate old backups (keep last 7 days)
find $BACKUP_DIR -name "db_backup_*.sql.gz" -mtime +7 -delete

echo "Backup completed: db_backup_$TIMESTAMP.sql.gz"
```

Add to crontab:
```bash
0 2 * * * /path/to/backup.sh
```

### Health Check Script

Create `health-check.sh`:

```bash
#!/bin/bash
set -e

# Check backend health
if ! curl -sf http://localhost:3001/api/health > /dev/null; then
    echo "Backend health check failed"
    exit 1
fi

# Check database connection
if ! docker exec crypto-tracker-db pg_isready -U tracker > /dev/null; then
    echo "Database health check failed"
    exit 1
fi

echo "All health checks passed"
exit 0
```

### Systemd Service (Optional)

Create `/etc/systemd/system/crypto-tracker.service`:

```ini
[Unit]
Description=Crypto Income Tracker
Requires=docker.service
After=docker.service

[Service]
Type=oneshot
RemainAfterExit=yes
WorkingDirectory=/opt/crypto-income-tracker
ExecStart=/usr/bin/docker compose up -d
ExecStop=/usr/bin/docker compose down
TimeoutStartSec=0

[Install]
WantedBy=multi-user.target
```

Enable:
```bash
sudo systemctl enable crypto-tracker
sudo systemctl start crypto-tracker
```

## Troubleshooting Deployment

### Issue: Services won't start
```bash
# Check logs
docker compose logs

# Verify ports
sudo netstat -tulpn | grep -E "3000|3001|5432"

# Check disk space
df -h

# Verify Docker
docker version
docker compose version
```

### Issue: Database connection errors
```bash
# Check PostgreSQL logs
docker logs crypto-tracker-db

# Verify environment variables
docker exec crypto-tracker-backend env | grep DATABASE_URL

# Test connection manually
docker exec -it crypto-tracker-db psql -U tracker -d crypto_tracker
```

### Issue: Indexing failures
```bash
# Check backend logs
docker logs crypto-tracker-backend -f

# Verify RPC endpoint
curl $ARB_RPC_URL

# Test with smaller START_BLOCK
```

## Rollback Plan

If deployment fails:

1. **Stop services:**
   ```bash
   docker compose down
   ```

2. **Restore backup:**
   ```bash
   gunzip < backup.sql.gz | docker exec -i crypto-tracker-db psql -U tracker crypto_tracker
   ```

3. **Restart previous version:**
   ```bash
   git checkout <previous-version>
   docker compose up -d
   ```

## Scaling Considerations

### Vertical Scaling
- Increase Docker container resources
- Upgrade server CPU/RAM
- Use faster storage (SSD)

### Horizontal Scaling (Future)
- Add read replicas for PostgreSQL
- Implement API load balancing
- Use Redis for session management
- Separate frontend to CDN

### Database Optimization
- Regular VACUUM and ANALYZE
- Optimize indexes based on query patterns
- Consider partitioning events table by date

## Monitoring Dashboard (Optional)

Consider setting up:
- **Grafana** for metrics visualization
- **Prometheus** for metrics collection
- **Loki** for log aggregation
- **Uptime Kuma** for uptime monitoring

## Security Checklist

- [ ] Use strong, unique passwords
- [ ] Enable firewall (ufw/iptables)
- [ ] Regular security updates
- [ ] SSL/TLS certificates
- [ ] Rate limiting configured
- [ ] CORS properly configured
- [ ] Input validation on all endpoints
- [ ] SQL injection protection (parameterized queries)
- [ ] Regular backup testing
- [ ] Incident response plan documented

## Performance Benchmarks

Document your baseline performance:

- Average indexing time for 10 positions: _____ minutes
- Average API response time: _____ ms
- Database query times: _____ ms
- Concurrent user capacity: _____ users
- RPC requests per minute: _____

## Support and Maintenance

### Documentation
- Keep README.md updated
- Document all configuration changes
- Maintain changelog
- Create troubleshooting guide

### Team Knowledge
- Train team members on deployment
- Document emergency procedures
- Create runbooks for common tasks
- Set up on-call rotation if needed

## Success Criteria

Deployment is successful when:

- [ ] All services start automatically
- [ ] Health checks pass
- [ ] Test wallet can be indexed
- [ ] Data persists across restarts
- [ ] Performance meets requirements
- [ ] Monitoring is operational
- [ ] Backups are working
- [ ] Team can access and manage system

---

## Quick Commands Reference

```bash
# Deploy
docker compose up -d --build

# Update
git pull
docker compose up -d --build

# Restart
docker compose restart

# Stop
docker compose down

# View logs
docker compose logs -f [service]

# Backup
docker exec crypto-tracker-db pg_dump -U tracker crypto_tracker > backup.sql

# Restore
cat backup.sql | docker exec -i crypto-tracker-db psql -U tracker crypto_tracker

# Clean restart
docker compose down -v
docker compose up -d --build

# Health check
curl http://localhost:3001/api/health
```
