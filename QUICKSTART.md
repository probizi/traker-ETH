# Quick Start Guide

Get your Crypto Income Tracker running in 5 minutes!

## Prerequisites

- **Docker Desktop** installed and running
- **Internet connection** to download images
- **5 minutes** of your time

## Step-by-Step Instructions

### 1. Open Terminal/Command Prompt

**Windows:**
- Press `Win + R`
- Type `cmd` and press Enter

**Mac/Linux:**
- Press `Cmd + Space` (Mac) or `Ctrl + Alt + T` (Linux)
- Type `terminal` and press Enter

### 2. Navigate to Project Directory

```bash
cd path/to/crypto-income-tracker
```

Example:
```bash
# Windows
cd C:\Users\YourName\Downloads\crypto-income-tracker

# Mac/Linux
cd ~/Downloads/crypto-income-tracker
```

### 3. Start the Application

```bash
docker compose up --build
```

**Wait for this message:**
```
✓ Migration completed successfully!
✓ Server running on port 3001
```

This takes 1-2 minutes on first run.

### 4. Open Your Browser

Navigate to:
```
http://localhost:3000
```

You should see the Crypto Income Tracker interface!

### 5. Try It Out

**Option A: Use a Test Address**

Copy and paste this address that has known activity:
```
0x47c031236e19d024b42f8AE6780E44A573170703
```

**Option B: Use Your Own Wallet**

Enter any Ethereum address you control.

Click **"Reindex"** and wait 1-5 minutes.

## What You'll See

If the wallet has WBTC/ETH LP positions on Arbitrum:
- ✅ Summary metrics (deposits, withdrawals, fees earned, APR)
- ✅ Event history with transaction links
- ✅ Income calculations

If the wallet has no positions:
- ✅ "No WBTC/ETH positions found" message

## Troubleshooting

### "Docker command not found"

**Install Docker Desktop:**
- Windows/Mac: https://www.docker.com/products/docker-desktop
- Linux: https://docs.docker.com/engine/install/

### "Port already in use"

**Stop the conflicting service:**
```bash
# Find what's using the port
lsof -i :3000  # Mac/Linux
netstat -ano | findstr :3000  # Windows

# Stop Docker if needed
docker compose down
```

### "Cannot connect to Docker daemon"

**Start Docker Desktop:**
- Open Docker Desktop application
- Wait for it to fully start (whale icon stops animating)
- Try again

### "Indexing takes forever"

**Use a faster RPC endpoint:**

1. Get a free API key from:
   - Infura: https://infura.io/
   - Alchemy: https://www.alchemy.com/

2. Create `.env` file:
```bash
ARB_RPC_URL=https://arbitrum-mainnet.infura.io/v3/YOUR_KEY
START_BLOCK=0
```

3. Restart:
```bash
docker compose down
docker compose up --build
```

### "Migration failed"

**Reset everything:**
```bash
docker compose down -v
docker compose up --build
```

## Stopping the Application

When you're done:

1. Press `Ctrl + C` in the terminal
2. Run:
```bash
docker compose down
```

## Restarting Later

Just run:
```bash
docker compose up
```

No need for `--build` unless you've made changes.

## Common Questions

**Q: Can I use this on mainnet Ethereum?**
A: No, this MVP only supports Arbitrum One.

**Q: What pools are supported?**
A: Only WBTC/ETH pools on Uniswap v3.

**Q: Do I need to connect my wallet?**
A: No! This is read-only. Just enter any address.

**Q: Is my data saved?**
A: Yes, in a local PostgreSQL database inside Docker.

**Q: How do I clear all data?**
A: Run `docker compose down -v`

**Q: Can multiple people use this at once?**
A: Yes, if deployed on a server. Locally, it's single-user.

## Next Steps

Once you're comfortable:

1. **Read the full README.md** for detailed documentation
2. **Check TESTING_GUIDE.md** for comprehensive testing
3. **Review DEPLOYMENT.md** if deploying to production
4. **Check TECHNICAL_DECISIONS.md** to understand the architecture

## Sample Wallet Addresses to Try

These addresses are known to have activity:

```
0x47c031236e19d024b42f8AE6780E44A573170703
0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599
0x742d35Cc6634C0532925a3b844Bc454e4438f44e
```

## Need Help?

- Check logs: `docker compose logs -f`
- Check service status: `docker compose ps`
- Health check: `curl http://localhost:3001/api/health`
- Database access: `docker exec -it crypto-tracker-db psql -U tracker -d crypto_tracker`

## Architecture Overview

```
┌─────────────────┐
│   Frontend      │  Port 3000 (React)
│  (localhost)    │
└────────┬────────┘
         │
         ├─────── HTTP ──────▶
         │
┌────────▼────────┐
│   Backend       │  Port 3001 (Express)
│  (localhost)    │
└────────┬────────┘
         │
         ├─────── SQL ───────▶
         │
┌────────▼────────┐
│   PostgreSQL    │  Port 5432
│  (localhost)    │
└─────────────────┘
```

## What's Happening Behind the Scenes?

1. **Frontend (React)**: User interface you see in the browser
2. **Backend (Node.js)**: Fetches blockchain data, calculates metrics
3. **Database (PostgreSQL)**: Stores wallet positions and events
4. **Indexer**: Scans Arbitrum blockchain for Uniswap v3 events
5. **Price Oracle**: Uses Chainlink to get historical USD prices

## Performance Tips

1. **Use a Private RPC**: Much faster than public endpoints
2. **Set START_BLOCK**: Skip old blocks if you know positions are recent
3. **Good Internet**: Blockchain scanning is network-intensive
4. **Patience**: First indexing takes time, subsequent ones are faster

## Security Note

This application is read-only and doesn't require:
- ❌ Private keys
- ❌ Wallet connection
- ❌ Signing transactions
- ❌ Gas fees

It's completely safe to use with any address!

---

## That's It!

You now have a working crypto income tracker for Uniswap v3 LP positions on Arbitrum.

**Enjoy tracking your passive income! 🪙**

---

## Quick Reference

```bash
# Start
docker compose up --build

# Stop
Ctrl + C, then: docker compose down

# View logs
docker compose logs -f

# Clean restart
docker compose down -v && docker compose up --build

# Access frontend
http://localhost:3000

# Check backend health
curl http://localhost:3001/api/health
```
