# Deployment Checklist

## Pre-Deployment Testing

### Local Testing
- [ ] Run `docker compose up --build` from clean state
- [ ] Verify all services start successfully
- [ ] Run `./health-check.sh` to verify health
- [ ] Test with a known wallet address
- [ ] Verify summary calculations are accurate
- [ ] Test empty state (wallet with no positions)
- [ ] Check transaction links to Arbiscan work
- [ ] Test on different browsers (Chrome, Firefox, Safari)
- [ ] Test responsive design on mobile

### Database Testing
- [ ] Verify migrations run automatically
- [ ] Check tables created correctly
- [ ] Verify indexes are present
- [ ] Test duplicate event handling (UNIQUE constraint)
- [ ] Verify portfolio creation and retrieval

### API Testing
- [ ] Test `POST /api/portfolios`
- [ ] Test `POST /api/portfolios/:address/reindex`
- [ ] Test `GET /api/portfolios/:address/summary`
- [ ] Test `GET /api/portfolios/:address/events`
- [ ] Test `GET /api/health`
- [ ] Verify error responses (400, 404, 500)

### Indexer Testing
- [ ] Test with wallet that has positions
- [ ] Test with wallet that has no positions
- [ ] Verify DEPOSIT events captured
- [ ] Verify WITHDRAW events captured
- [ ] Verify INCOME events captured
- [ ] Check USD valuations are reasonable
- [ ] Verify historical prices used when available
- [ ] Test START_BLOCK configuration

## Production Configuration

### Environment Variables
- [ ] Set production `ARB_RPC_URL` (use Infura/Alchemy)
- [ ] Configure appropriate `START_BLOCK`
- [ ] Set strong `POSTGRES_PASSWORD`
- [ ] Configure `PORT` if needed
- [ ] Set `NODE_ENV=production`

### RPC Provider
- [ ] Sign up for Infura or Alchemy
- [ ] Get Arbitrum endpoint URL
- [ ] Test endpoint works
- [ ] Monitor rate limits
- [ ] Set up billing alerts

### Database
- [ ] Use managed PostgreSQL (AWS RDS, Heroku, etc.)
- [ ] Enable automated backups
- [ ] Configure connection pooling
- [ ] Set up monitoring
- [ ] Plan for scaling

### Docker Configuration
- [ ] Review docker-compose.yml for production
- [ ] Configure volume persistence
- [ ] Set resource limits
- [ ] Configure restart policies
- [ ] Set up logging drivers

## Security

### Application Security
- [ ] Review CORS configuration
- [ ] Add rate limiting middleware
- [ ] Implement request validation
- [ ] Add authentication (if needed)
- [ ] Review SQL injection prevention
- [ ] Add input sanitization

### Infrastructure Security
- [ ] Use HTTPS (add reverse proxy)
- [ ] Configure firewall rules
- [ ] Restrict database access
- [ ] Review container security
- [ ] Set up security scanning
- [ ] Configure secrets management

### Data Security
- [ ] Review data retention policies
- [ ] Implement backup encryption
- [ ] Set up access logging
- [ ] Configure audit trails
- [ ] Review GDPR compliance (if needed)

## Monitoring & Observability

### Application Monitoring
- [ ] Set up error tracking (Sentry, etc.)
- [ ] Configure application logs
- [ ] Set up performance monitoring
- [ ] Create dashboards
- [ ] Configure alerts

### Infrastructure Monitoring
- [ ] Monitor CPU/Memory usage
- [ ] Monitor disk space
- [ ] Monitor database performance
- [ ] Set up uptime monitoring
- [ ] Configure health checks

### Alerts
- [ ] High error rate
- [ ] Service downtime
- [ ] Database connection issues
- [ ] RPC endpoint failures
- [ ] Disk space warnings

## Deployment

### Build & Deploy
- [ ] Create production `.env` file
- [ ] Build Docker images
- [ ] Push images to registry
- [ ] Deploy to production server
- [ ] Verify services start
- [ ] Run health checks
- [ ] Test with sample addresses

### DNS & Networking
- [ ] Configure domain name
- [ ] Set up SSL certificate
- [ ] Configure reverse proxy (nginx)
- [ ] Test HTTPS connections
- [ ] Verify CORS works

### Post-Deployment
- [ ] Monitor logs for errors
- [ ] Test all user flows
- [ ] Verify database writes
- [ ] Check API response times
- [ ] Monitor RPC usage
- [ ] Review initial metrics

## Documentation

### User Documentation
- [ ] Create user guide
- [ ] Document supported wallets
- [ ] Explain metrics calculations
- [ ] Add FAQ section
- [ ] Include troubleshooting guide

### Developer Documentation
- [ ] Document API endpoints
- [ ] Update README
- [ ] Document deployment process
- [ ] Add architecture diagrams
- [ ] Document database schema

### Operations Documentation
- [ ] Create runbook
- [ ] Document backup/restore
- [ ] Add incident response plan
- [ ] Document scaling procedures
- [ ] Create maintenance schedule

## Performance Optimization

### Backend
- [ ] Add Redis caching
- [ ] Implement connection pooling
- [ ] Optimize database queries
- [ ] Add query result caching
- [ ] Implement batch processing

### Frontend
- [ ] Enable production build
- [ ] Add code splitting
- [ ] Optimize bundle size
- [ ] Add service worker (PWA)
- [ ] Configure CDN

### Database
- [ ] Review index usage
- [ ] Optimize slow queries
- [ ] Configure autovacuum
- [ ] Set up read replicas (if needed)
- [ ] Plan for partitioning

## Backup & Recovery

### Backup Strategy
- [ ] Configure automated database backups
- [ ] Test backup restoration
- [ ] Document backup frequency
- [ ] Set up off-site backups
- [ ] Configure backup retention

### Disaster Recovery
- [ ] Document recovery procedures
- [ ] Test disaster recovery
- [ ] Set up failover strategy
- [ ] Configure backup region (if needed)
- [ ] Create recovery time objectives

## Maintenance

### Regular Tasks
- [ ] Review logs weekly
- [ ] Monitor database size
- [ ] Check RPC usage
- [ ] Review error rates
- [ ] Update dependencies monthly

### Updates
- [ ] Plan update schedule
- [ ] Test updates in staging
- [ ] Document rollback procedure
- [ ] Communicate downtime
- [ ] Monitor after updates

## Scaling Plan

### Vertical Scaling
- [ ] Monitor resource usage
- [ ] Plan for CPU upgrades
- [ ] Plan for memory upgrades
- [ ] Plan for storage upgrades

### Horizontal Scaling
- [ ] Plan for load balancer
- [ ] Consider multiple backend instances
- [ ] Plan for database sharding
- [ ] Consider caching layer
- [ ] Plan for CDN

## Legal & Compliance

### Legal
- [ ] Review terms of service
- [ ] Add privacy policy
- [ ] Review data handling
- [ ] Consider disclaimers
- [ ] Review liability

### Compliance
- [ ] Review GDPR (if EU users)
- [ ] Consider data residency
- [ ] Review audit requirements
- [ ] Plan for compliance reporting

## Launch Checklist

### Final Pre-Launch
- [ ] Complete smoke testing
- [ ] Verify all integrations
- [ ] Test rollback procedure
- [ ] Brief support team
- [ ] Prepare announcement

### Launch Day
- [ ] Deploy to production
- [ ] Monitor closely
- [ ] Test with real users
- [ ] Address immediate issues
- [ ] Gather initial feedback

### Post-Launch
- [ ] Monitor for 24 hours
- [ ] Review error logs
- [ ] Check performance metrics
- [ ] Gather user feedback
- [ ] Plan improvements

## Support

### Support Channels
- [ ] Set up support email
- [ ] Create FAQ
- [ ] Set up community (Discord, etc.)
- [ ] Document common issues
- [ ] Train support team

### Response Times
- [ ] Define SLA
- [ ] Set up on-call rotation
- [ ] Document escalation process
- [ ] Create incident response plan

---

## Notes

This checklist is comprehensive and not all items may apply to your deployment scenario. Prioritize based on your specific needs and timeline.

For MVP deployment, focus on:
1. Pre-deployment testing
2. Production configuration
3. Basic security
4. Monitoring
5. Backup strategy

More advanced items can be implemented iteratively as the product matures.
