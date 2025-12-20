# Testing Guide for Crypto Income Tracker MVP

## Pre-Testing Checklist

Before starting, ensure you have:

1. **Docker and Docker Compose installed**
   ```bash
   docker --version
   docker-compose --version
   ```

2. **Sufficient disk space** (at least 2GB free)

3. **Access to an Arbitrum RPC endpoint** (optional but recommended for better performance)

## Quick Start Test

### Step 1: Initial Setup

```bash
# Navigate to project directory
cd crypto-income-tracker

# Copy environment template
cp .env.example .env

# (Optional) Edit .env to add your Arbitrum RPC URL
# nano .env
```

### Step 2: Start the Application

```bash
# Start all services with build
docker compose up --build
```

**Expected Output:**
```
✓ PostgreSQL is ready!
✓ Running database migrations...
✓ portfolios table created
✓ events table created
✓ indexes created
✓ Migration completed successfully!
✓ Starting application...
✓ Server running on port 3001
```

**What to Look For:**
- No errors in the logs
- Backend starts after migrations complete
- Frontend compiles successfully
- All services show "healthy" status

### Step 3: Access the Application

1. Open your browser
2. Navigate to: `http://localhost:3000`
3. You should see the Crypto Income Tracker interface

### Step 4: Test with Sample Address

Use one of these test addresses (wallets known to have Uniswap v3 activity):

**Test Address 1 (High Activity):**
```
0x47c031236e19d024b42f8AE6780E44A573170703
```

**Test Address 2 (Moderate Activity):**
```
0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599
```

**Test Address 3 (Your own wallet):**
```
Enter any Ethereum address you control
```

### Step 5: Perform Reindex

1. Paste an address into the input field
2. Click "Reindex"
3. Wait for indexing to complete (may take 1-5 minutes)

**Expected Behavior:**
- Shows "Indexing..." spinner
- No error messages
- Eventually shows either:
  - Summary metrics + events table (if positions found)
  - "No WBTC/ETH positions found" (if no positions)

## Detailed Testing Scenarios

### Test Case 1: Empty Wallet (No Positions)

**Input:** Any address without Uniswap v3 positions
```
0x0000000000000000000000000000000000000001
```

**Expected Result:**
- ✓ No 500 errors
- ✓ Shows "No WBTC/ETH positions found" message
- ✓ Clean UI state
- ✓ Backend logs show "No positions found"

### Test Case 2: Wallet with Positions

**Input:** Active LP wallet address

**Expected Result:**
- ✓ Summary metrics displayed
- ✓ All USD values are reasonable (not $0, not $999,999,999)
- ✓ Events table populated
- ✓ Transaction hashes are clickable and link to Arbiscan
- ✓ Dates are formatted properly

### Test Case 3: Re-indexing Same Wallet

**Steps:**
1. Index a wallet successfully
2. Click "Reindex" again
3. Wait for completion

**Expected Result:**
- ✓ Old events cleared
- ✓ New events indexed
- ✓ Metrics recalculated correctly
- ✓ No duplicate entries

### Test Case 4: Multiple Wallets in Sequence

**Steps:**
1. Index wallet A
2. View results
3. Enter wallet B
4. Click "Reindex"
5. View results

**Expected Result:**
- ✓ Results for wallet B shown (not A)
- ✓ Each wallet's data is isolated
- ✓ No cross-contamination of data

## API Testing

### Health Check

```bash
curl http://localhost:3001/api/health
```

**Expected Response:**
```json
{"status":"ok"}
```

### Create Portfolio

```bash
curl -X POST http://localhost:3001/api/portfolios \
  -H "Content-Type: application/json" \
  -d '{"address":"0x47c031236e19d024b42f8AE6780E44A573170703"}'
```

**Expected Response:**
```json
{
  "id": 1,
  "address": "0x47c031236e19d024b42f8ae6780e44a573170703"
}
```

### Reindex Portfolio

```bash
curl -X POST http://localhost:3001/api/portfolios/0x47c031236e19d024b42f8AE6780E44A573170703/reindex
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Reindexing completed"
}
```

### Get Summary

```bash
curl http://localhost:3001/api/portfolios/0x47c031236e19d024b42f8AE6780E44A573170703/summary
```

**Expected Response:**
```json
{
  "totalDeposited": 50000.00,
  "totalWithdrawn": 10000.00,
  "feesEarned": 2500.00,
  "netProfit": 2500.00,
  "incomeLast30Days": 800.00,
  "incomeLast90Days": 2400.00,
  "apr30d": 19.20,
  "safeWithdrawal": 560.00
}
```

### Get Events

```bash
curl http://localhost:3001/api/portfolios/0x47c031236e19d024b42f8AE6780E44A573170703/events?limit=10
```

**Expected Response:**
```json
{
  "events": [
    {
      "date": "2024-12-01T10:30:00.000Z",
      "type": "INCOME",
      "usd": 125.50,
      "txHash": "0xabc123..."
    }
  ]
}
```

## Database Testing

### Connect to PostgreSQL

```bash
docker exec -it crypto-tracker-db psql -U tracker -d crypto_tracker
```

### Verify Tables

```sql
-- List all tables
\dt

-- Should show:
-- portfolios
-- events
```

### Check Data

```sql
-- View portfolios
SELECT * FROM portfolios;

-- View event counts by type
SELECT kind, COUNT(*) FROM events GROUP BY kind;

-- View recent events
SELECT kind, usd, ts FROM events ORDER BY ts DESC LIMIT 10;
```

### Verify Indexes

```sql
-- List indexes
\di

-- Should include:
-- idx_events_portfolio_id
-- idx_events_kind
-- idx_events_ts
```

## Performance Testing

### Indexing Speed

**Test:** Index a wallet with 10+ positions

**Metrics to Monitor:**
- Time to complete indexing
- RPC call rate (check backend logs)
- Memory usage

**Expected Performance:**
- 10 positions: ~1-2 minutes
- 50 positions: ~3-5 minutes
- 100 positions: ~5-10 minutes

**If Slow:**
- Use a private RPC endpoint (Infura, Alchemy)
- Set START_BLOCK to a more recent block
- Check network connection

### Concurrent Requests

**Test:** Have multiple users index different wallets simultaneously

**Expected Behavior:**
- All requests complete successfully
- No database deadlocks
- No data corruption

## Error Handling Tests

### Test Case: Invalid Address Format

**Input:** `invalid_address`

**Expected:**
- Frontend validates format (optional)
- Backend handles gracefully
- User sees clear error message

### Test Case: Network Disconnection

**Steps:**
1. Start indexing
2. Disconnect network
3. Observe behavior

**Expected:**
- Error caught and reported
- No hanging processes
- User can retry

### Test Case: RPC Rate Limiting

**Scenario:** Using public RPC that hits rate limits

**Expected:**
- Retry logic kicks in
- Partial results saved
- User informed of issue

## Troubleshooting Common Issues

### Issue: "Database connection failed"

**Solution:**
```bash
# Check if PostgreSQL is running
docker ps | grep postgres

# View PostgreSQL logs
docker logs crypto-tracker-db

# Restart services
docker compose restart
```

### Issue: "Migration failed"

**Solution:**
```bash
# Check migration logs
docker logs crypto-tracker-backend

# Reset database
docker compose down -v
docker compose up --build
```

### Issue: "Indexing takes forever"

**Solution:**
1. Use a private RPC endpoint
2. Set START_BLOCK to recent block (e.g., 150000000)
3. Check RPC endpoint status

### Issue: "Frontend can't connect to backend"

**Solution:**
```bash
# Verify backend is running
curl http://localhost:3001/api/health

# Check backend logs
docker logs crypto-tracker-backend

# Verify environment variable
echo $VITE_API_URL
```

### Issue: "No positions found" (but you know there are)

**Possible Causes:**
- Wrong network (app only supports Arbitrum)
- Wrong pool (app only tracks WBTC/ETH)
- Positions created before START_BLOCK

**Solution:**
- Verify wallet on Arbiscan
- Check if wallet has WBTC/ETH LP positions
- Set START_BLOCK=0 to scan all blocks

## Load Testing (Optional)

### Test Multiple Concurrent Reindexes

```bash
# Install siege or ab (Apache Bench)
sudo apt-get install siege

# Run load test
siege -c 5 -r 2 -H "Content-Type: application/json" \
  'http://localhost:3001/api/portfolios/0xADDRESS/reindex POST'
```

**Expected:**
- All requests complete
- No errors
- Reasonable response times

## Success Criteria

The MVP is considered successful if:

- ✅ `docker compose up --build` works from scratch
- ✅ Database tables created automatically
- ✅ Migrations run successfully
- ✅ Wallet can be indexed without errors
- ✅ Summary returns accurate USD values
- ✅ Events table populated correctly
- ✅ Empty wallet shows proper empty state
- ✅ Frontend displays all data correctly
- ✅ Transaction links work
- ✅ No memory leaks after multiple reindexes
- ✅ Error messages are clear and helpful

## Reporting Issues

When reporting issues, include:

1. **Environment:**
   - OS and version
   - Docker version
   - RPC endpoint used

2. **Steps to Reproduce:**
   - Exact commands run
   - Wallet address tested
   - Screenshots if applicable

3. **Logs:**
   ```bash
   docker compose logs > logs.txt
   ```

4. **Expected vs Actual Behavior**

## Next Steps After Testing

Once all tests pass:

1. **Document any edge cases** discovered
2. **Note performance benchmarks** for your setup
3. **Create a list of known limitations**
4. **Plan future enhancements** based on testing insights

---

## Quick Reference Commands

```bash
# Start fresh
docker compose down -v && docker compose up --build

# View logs
docker compose logs -f

# View specific service logs
docker compose logs -f backend

# Check service status
docker compose ps

# Restart specific service
docker compose restart backend

# Stop all services
docker compose down

# Access database
docker exec -it crypto-tracker-db psql -U tracker -d crypto_tracker

# Check backend health
curl http://localhost:3001/api/health
```
