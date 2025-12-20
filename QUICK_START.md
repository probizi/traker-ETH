# 🚀 Quick Start Guide

## Get Started in 3 Steps

### 1. Setup
```bash
cd crypto-income-tracker
cp .env.example .env
```

### 2. Launch
```bash
docker compose up --build
```

Wait for the services to start (takes 2-3 minutes first time).

### 3. Use
Open your browser to: **http://localhost:3000**

Enter a wallet address and click "Reindex"!

---

## What's Included

✅ **Backend API** (Node.js + TypeScript + Express)
✅ **Frontend** (React + TypeScript + Vite)  
✅ **Database** (PostgreSQL with auto-migrations)
✅ **Blockchain Indexer** (Uniswap v3 event tracking)
✅ **Price Oracle** (Chainlink historical prices)

---

## Key Features

- 📊 Track WBTC/ETH Uniswap v3 positions on Arbitrum
- 💰 Calculate fees earned, APR, and safe withdrawal rate
- 📈 Historical USD valuation using Chainlink
- 🔄 One-click reindexing
- 📱 Responsive design

---

## Project Structure

```
crypto-income-tracker/
├── README.md                    ← Full documentation
├── TECHNICAL_DECISIONS.md       ← Architecture details
├── docker-compose.yml           ← Orchestration
├── backend/                     ← API server
│   ├── src/
│   │   ├── services/           ← Indexer, price oracle, analytics
│   │   ├── routes/             ← API endpoints
│   │   └── db/                 ← Database config & migrations
│   └── entrypoint.sh           ← Ensures migrations run
└── frontend/                    ← React app
    └── src/
        ├── App.tsx             ← Main component
        └── App.css             ← Styles
```

---

## Troubleshooting

**Services won't start?**
```bash
docker compose down -v
docker compose up --build
```

**Check service health:**
```bash
./health-check.sh
```

**View logs:**
```bash
docker compose logs -f backend
docker compose logs -f frontend
```

---

## Important Notes

⚠️ **First indexing takes 5-15 minutes** depending on positions and RPC speed

⚠️ **Public RPC may be slow** - consider using Infura/Alchemy:
```bash
# Edit .env
ARB_RPC_URL=https://arbitrum-mainnet.infura.io/v3/YOUR_KEY
```

⚠️ **Empty state is normal** if wallet has no WBTC/ETH positions

---

## Definition of Done ✓

✅ `docker compose up --build` works from scratch  
✅ Tables created automatically  
✅ Wallet indexing works without errors  
✅ Summary returns correct USD values  
✅ Events table populated  
✅ Empty state shown when no positions found  

---

## Next Steps

1. Read `README.md` for comprehensive documentation
2. Check `TECHNICAL_DECISIONS.md` for architecture details
3. See `SAMPLE_ADDRESSES.md` for test wallet ideas
4. Explore the API at http://localhost:3001/api/health

---

## Support

Having issues? Check:
- Docker is running
- Ports 3000, 3001, 5432 are available
- `.env` file exists
- Check logs: `docker compose logs -f`

---

**Built with ❤️ for the DeFi community**
