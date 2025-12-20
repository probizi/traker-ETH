# Crypto Income Tracker MVP

A passive income tracker for Uniswap v3 WBTC/ETH liquidity positions on Arbitrum One.

## Features

- Track deposits, withdrawals, and fee income from Uniswap v3 LP positions
- Real-time assets valuation (current portfolio value)
- Historical USD valuation using Chainlink price feeds
- Calculate annual yield, safe withdrawal rate, and net profit
- Support for WBTC/ETH pool on Arbitrum One
- Clean, responsive web interface

## Quick Start

### Prerequisites

- Docker and Docker Compose
- **Infura API Key** (recommended for fast indexing)
  - Free tier: 100,000 requests/day
  - **[📖 See INFURA_SETUP.md for detailed guide](INFURA_SETUP.md)**

### Installation

1. Clone the repository or extract the project files

2. **Get your Infura API key** (5 minutes):
   - Sign up at https://infura.io/
   - Create a new project
   - Enable "Arbitrum One"
   - Copy your endpoint URL
   - **[Full guide: INFURA_SETUP.md](INFURA_SETUP.md)**

3. Create a `.env` file in the root directory:
```bash
cp .env.example .env
```

4. Edit `.env` and add your Infura key:
```bash
ARB_RPC_URL=https://arbitrum-mainnet.infura.io/v3/YOUR_KEY_HERE
START_BLOCK=150000000
```

5. Start the application:
```bash
docker compose up --build
```

That's it! The application will:
- Start PostgreSQL and wait for it to be ready
- Run database migrations automatically
- Start the backend API on port 3001
- Start the frontend on port 3000

### Access the Application

Open your browser and navigate to:
```
http://localhost:3000
```

### Using the Application

1. Enter an Ethereum wallet address (e.g., `0x...`)
2. Click "Reindex" to scan for Uniswap v3 WBTC/ETH positions
3. View summary metrics and transaction history

**Note:** Indexing may take several minutes depending on the number of positions and RPC speed.

**⚡ Performance:**
- With Infura: 3-5 minutes for 50 positions
- With public RPC: 20-30 minutes (not recommended)
- **[Setup Infura for best performance](INFURA_SETUP.md)**

## Architecture

### Backend (Node.js/TypeScript/Express)

- **Database:** PostgreSQL with two tables (`portfolios`, `events`)
- **Indexer:** Scans Uniswap v3 NonfungiblePositionManager events
- **Price Oracle:** Uses Chainlink price feeds for historical USD valuation
- **API:** RESTful endpoints for portfolio management

### Frontend (React/TypeScript/Vite)

- Clean, responsive UI
- Real-time indexing feedback
- Empty state handling
- Transaction history with links to Arbiscan

### Key Files

```
crypto-income-tracker/
├── docker-compose.yml          # Orchestrates all services
├── backend/
│   ├── Dockerfile              # Backend container
│   ├── entrypoint.sh           # Ensures migrations run before startup
│   ├── src/
│   │   ├── index.ts            # Express server
│   │   ├── db/
│   │   │   ├── config.ts       # PostgreSQL connection
│   │   │   └── migrate.ts      # Database schema
│   │   ├── contracts/
│   │   │   └── abis.ts         # Uniswap v3 & Chainlink ABIs
│   │   ├── services/
│   │   │   ├── indexer.ts      # Blockchain event indexing
│   │   │   ├── priceOracle.ts  # Chainlink price feeds
│   │   │   └── analytics.ts    # Summary calculations
│   │   └── routes/
│   │       └── api.ts          # API endpoints
└── frontend/
    ├── Dockerfile
    └── src/
        ├── App.tsx             # Main React component
        └── App.css             # Styles
```

## API Endpoints

### `POST /api/portfolios`
Create or retrieve a portfolio by address.

**Body:**
```json
{
  "address": "0x..."
}
```

**Response:**
```json
{
  "id": 1,
  "address": "0x..."
}
```

### `POST /api/portfolios/:address/reindex`
Reindex a wallet's Uniswap v3 positions.

**Response:**
```json
{
  "success": true,
  "message": "Reindexing completed"
}
```

### `GET /api/portfolios/:address/summary`
Get portfolio summary metrics.

**Response:**
```json
{
  "totalDeposited": 50000,
  "totalWithdrawn": 10000,
  "assetsValue": 42500,
  "netProfit": 2500,
  "incomeLast30Days": 800,
  "incomeLast90Days": 2400,
  "apr30d": 19.2,
  "safeWithdrawal": 560
}
```

### `GET /api/portfolios/:address/events?limit=200`
Get portfolio events.

**Response:**
```json
{
  "events": [
    {
      "date": "2024-12-01T10:30:00Z",
      "type": "DEPOSIT",
      "usd": 25000,
      "txHash": "0x..."
    }
  ]
}
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `ARB_RPC_URL` | Arbitrum RPC endpoint | `https://arb1.arbitrum.io/rpc` |
| `START_BLOCK` | Starting block for event queries | `0` |
| `DATABASE_URL` | PostgreSQL connection string | Set in docker-compose.yml |
| `PORT` | Backend server port | `3001` |

## Database Schema

### `portfolios` table
```sql
CREATE TABLE portfolios (
  id BIGSERIAL PRIMARY KEY,
  address TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

### `events` table
```sql
CREATE TABLE events (
  id BIGSERIAL PRIMARY KEY,
  portfolio_id BIGINT REFERENCES portfolios(id),
  kind TEXT NOT NULL,
  tx_hash TEXT NOT NULL,
  log_index INT NOT NULL,
  block_number BIGINT NOT NULL,
  ts TIMESTAMPTZ NOT NULL,
  usd NUMERIC NOT NULL,
  meta JSONB,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (tx_hash, log_index)
);
```

## Event Classification Logic

1. **DEPOSIT:** `IncreaseLiquidity` events
2. **WITHDRAW:** `DecreaseLiquidity` events (principal removal)
3. **INCOME:** `Collect` events without corresponding `DecreaseLiquidity` in same transaction

## Summary Calculations

### Fees Earned
```
Sum of all INCOME events
```

### Net Profit
```
Fees Earned - (Total Withdrawn - Total Deposited)
```

### APR (30d)
```
(Fees Last 30 Days / Average Capital Last 30 Days) × (365 / 30) × 100
```

### Safe Withdrawal
```
(Fees Last 90 Days / 3) × 0.7
```

## Troubleshooting

### Database connection errors
Ensure PostgreSQL is ready before backend starts. The `entrypoint.sh` script handles this automatically.

### RPC rate limiting
Use a private RPC endpoint (Infura, Alchemy, etc.) for better performance.

### Indexing takes too long
Set `START_BLOCK` to a more recent block number if you know when positions were created.

### No positions found
This wallet may not have any WBTC/ETH Uniswap v3 positions on Arbitrum. Try a different address.

## Development

### Run without Docker

**Backend:**
```bash
cd backend
npm install
npm run dev
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

### View Logs

```bash
# All services
docker compose logs -f

# Specific service
docker compose logs -f backend
docker compose logs -f postgres
```

### Restart Services

```bash
docker compose restart
```

### Stop Services

```bash
docker compose down
```

### Clean Everything

```bash
docker compose down -v  # Removes volumes (database data)
```

## Limitations (MVP Scope)

- Single network: Arbitrum One only
- Single pool: WBTC/ETH 0.3% pool only
- Read-only: No wallet connection or signing
- No multi-chain support
- No gas cost accounting
- No impermanent loss calculation

## Future Enhancements

- Support for multiple pools and networks
- Real-time websocket updates
- Wallet Connect integration
- Gas cost tracking
- Impermanent loss calculator
- Portfolio comparison
- CSV export

## License

MIT

## Support

For issues or questions, please open an issue on the repository.
