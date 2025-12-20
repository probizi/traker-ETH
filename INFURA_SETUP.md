# 🚀 Infura Setup Guide for Crypto Income Tracker

This guide will help you set up Infura RPC for fast and reliable blockchain indexing.

## Why Infura?

✅ **Fast**: 10-50x faster than public RPC  
✅ **Reliable**: 99.9% uptime  
✅ **Free Tier**: 100,000 requests/day (enough for most use cases)  
✅ **Easy Setup**: Takes 5 minutes  

---

## Step 1: Create Infura Account

1. Go to: **https://infura.io/**
2. Click **"Sign Up"** (top right)
3. Fill in:
   - Email
   - Password
   - Accept terms
4. Click **"Create Account"**
5. **Verify your email** (check inbox)

---

## Step 2: Create an API Key

1. After login, you'll see the dashboard
2. Click **"Create New API Key"** (or **"Create New Project"**)
3. Fill in:
   - **Project Name**: `Crypto Income Tracker` (or any name)
   - **Network**: Select **"Web3 API"**
4. Click **"Create"**

---

## Step 3: Enable Arbitrum One

1. Click on your newly created project
2. In the **"Network Endpoints"** section, find **"Arbitrum One"**
3. Make sure **Arbitrum One** is enabled (toggle should be ON)
4. You'll see URLs like:
   ```
   HTTPS: https://arbitrum-mainnet.infura.io/v3/YOUR_KEY_HERE
   WSS:   wss://arbitrum-mainnet.infura.io/ws/v3/YOUR_KEY_HERE
   ```

---

## Step 4: Copy Your Endpoint

1. Find the **HTTPS** endpoint
2. It looks like: `https://arbitrum-mainnet.infura.io/v3/abc123def456...`
3. **Copy this entire URL** (including the key at the end)

Example:
```
https://arbitrum-mainnet.infura.io/v3/9aa3d95b3bc440fa88ea12eaa4456789
```

---

## Step 5: Configure Your Project

### Option A: Create .env file (Recommended)

1. Navigate to your project folder:
   ```bash
   cd crypto-income-tracker
   ```

2. Copy the example file:
   ```bash
   cp .env.example .env
   ```

3. Edit the .env file:
   ```bash
   nano .env
   # or use any text editor
   ```

4. Replace `YOUR_INFURA_KEY_HERE` with your actual endpoint:
   ```bash
   ARB_RPC_URL=https://arbitrum-mainnet.infura.io/v3/9aa3d95b3bc440fa88ea12eaa4456789
   START_BLOCK=150000000
   ```

5. Save and close (Ctrl+X, then Y, then Enter)

### Option B: Set environment variable directly

```bash
export ARB_RPC_URL="https://arbitrum-mainnet.infura.io/v3/YOUR_KEY_HERE"
export START_BLOCK=150000000
```

---

## Step 6: Start the Application

```bash
# Stop if already running
docker compose down

# Start with new configuration
docker compose up --build
```

---

## Step 7: Verify It's Working

### Check Logs

```bash
docker compose logs -f backend
```

You should see:
```
✓ PostgreSQL is ready!
✓ Migration completed successfully!
Server running on port 3001
RPC URL: https://arbitrum-mainnet.infura.io/v3/...
```

### Test Indexing

1. Open: **http://localhost:3000**
2. Enter a test wallet:
   ```
   0x47c031236e19d024b42f8AE6780E44A573170703
   ```
3. Click **"Scan Wallet"**
4. **Indexing should complete in 3-5 minutes** (vs 20-30 min with public RPC)

---

## 🎯 Performance Comparison

| RPC Type | Speed | Reliability | Cost |
|----------|-------|-------------|------|
| Public (`arb1.arbitrum.io`) | ⭐ Slow | ⭐⭐ Poor | Free |
| Infura Free Tier | ⭐⭐⭐⭐ Fast | ⭐⭐⭐⭐⭐ Excellent | Free |
| Infura Paid | ⭐⭐⭐⭐⭐ Very Fast | ⭐⭐⭐⭐⭐ Excellent | $50/mo |

---

## 📊 Infura Free Tier Limits

- **100,000 requests/day**
- **25 requests/second**

### Is this enough?

**For typical usage:**
- Indexing 1 wallet with 50 positions: ~2,000 requests
- You can index **50 wallets per day** on free tier ✅

**If you hit limits:**
- Upgrade to paid plan ($50/month for 1M requests/day)
- Or use multiple free API keys (create multiple projects)

---

## 🔒 Security Best Practices

### ⚠️ Never commit your API key to Git!

1. Make sure `.env` is in `.gitignore`:
   ```bash
   echo ".env" >> .gitignore
   ```

2. Use environment variables on hosting platforms:
   - **Railway**: Settings → Variables
   - **Render**: Environment → Environment Variables
   - **Heroku**: Settings → Config Vars

### 🔐 Restrict API Key (Optional)

In Infura dashboard:
1. Click your project
2. Go to **"Settings"**
3. Under **"Security"**:
   - Add **Contract Addresses** (Uniswap v3 contracts)
   - Add **User Agents** (your app name)
   - Add **Allowed Origins** (your domain)

---

## 🐛 Troubleshooting

### Issue: "Invalid project id"

**Solution:**
- Check if you copied the full URL (including `/v3/YOUR_KEY`)
- Make sure Arbitrum One is enabled in your Infura project

### Issue: "Rate limit exceeded"

**Solution:**
- You've hit the 100k requests/day limit
- Wait 24 hours, or upgrade to paid plan
- Or create a second Infura project (separate API key)

### Issue: Slow indexing even with Infura

**Solution:**
- Set `START_BLOCK` to a recent block (not 0)
- Check your internet connection
- Verify Infura is working: https://status.infura.io/

### Issue: "Cannot connect to RPC"

**Solution:**
```bash
# Test your RPC manually
curl https://arbitrum-mainnet.infura.io/v3/YOUR_KEY \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}'

# Should return something like:
# {"jsonrpc":"2.0","id":1,"result":"0xb3e4a80"}
```

---

## 📈 Monitoring Your Usage

1. Go to Infura dashboard
2. Click your project
3. View **"Stats"** tab
4. Monitor:
   - Requests today
   - Requests per second
   - Success rate

---

## 🚀 Production Deployment

For production (Railway, Render, AWS, etc.):

1. **Set environment variable** on your hosting platform:
   ```
   ARB_RPC_URL=https://arbitrum-mainnet.infura.io/v3/YOUR_KEY
   START_BLOCK=150000000
   ```

2. **Don't include .env file** in deployment (use platform's env vars)

3. **Monitor Infura usage** to ensure you don't hit limits

---

## 💡 Pro Tips

### Tip 1: Use Multiple API Keys

Create 2-3 Infura projects to have backup keys:
```bash
# Primary
ARB_RPC_URL=https://arbitrum-mainnet.infura.io/v3/KEY1

# Backup (use if primary hits limit)
ARB_RPC_URL_BACKUP=https://arbitrum-mainnet.infura.io/v3/KEY2
```

### Tip 2: Optimize START_BLOCK

Don't start from block 0! Use Arbiscan to find when positions were created:

1. Go to: https://arbiscan.io/
2. Enter wallet address
3. Check **"Txns"** tab
4. Find first Uniswap transaction
5. Note the block number
6. Set `START_BLOCK` to that block (or a bit earlier)

### Tip 3: Cache Results

The app already caches indexed data in PostgreSQL, so:
- First index: slow (3-5 min)
- Subsequent views: instant (from database)

---

## 🎓 Additional Resources

- **Infura Docs**: https://docs.infura.io/
- **Arbitrum Explorer**: https://arbiscan.io/
- **Support**: https://support.infura.io/

---

## ✅ Quick Checklist

- [ ] Infura account created
- [ ] API key generated
- [ ] Arbitrum One enabled
- [ ] Endpoint URL copied
- [ ] .env file created
- [ ] ARB_RPC_URL set
- [ ] START_BLOCK set (not 0)
- [ ] Docker restarted
- [ ] Test indexing successful
- [ ] Performance improved

---

**Need help?** Check the main README.md or open an issue!

---

**Happy indexing! 🚀**
