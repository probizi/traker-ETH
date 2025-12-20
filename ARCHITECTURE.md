# System Architecture

## High-Level Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                           USER BROWSER                          │
│                      http://localhost:3000                      │
└────────────────────────────────┬────────────────────────────────┘
                                 │
                                 │ HTTP/REST
                                 │
┌────────────────────────────────▼────────────────────────────────┐
│                          FRONTEND                               │
│                    React + TypeScript + Vite                    │
│                                                                 │
│  Components:                                                    │
│  • Wallet address input                                         │
│  • Reindex button                                               │
│  • Summary metrics display                                      │
│  • Events table                                                 │
│  • Loading states                                               │
│  • Empty states                                                 │
└────────────────────────────────┬────────────────────────────────┘
                                 │
                                 │ HTTP API Calls
                                 │
┌────────────────────────────────▼────────────────────────────────┐
│                        BACKEND API                              │
│                   Node.js + Express + TypeScript                │
│                                                                 │
│  Routes:                                                        │
│  • POST /api/portfolios                                         │
│  • POST /api/portfolios/:address/reindex                        │
│  • GET  /api/portfolios/:address/summary                        │
│  • GET  /api/portfolios/:address/events                         │
│  • GET  /api/health                                             │
│                                                                 │
│  ┌─────────────────────────────────────────────────────┐       │
│  │              SERVICE LAYER                           │       │
│  │                                                       │       │
│  │  ┌──────────────┐  ┌──────────────┐  ┌───────────┐ │       │
│  │  │   Indexer    │  │ PriceOracle  │  │ Analytics │ │       │
│  │  │              │  │              │  │           │ │       │
│  │  │ • Discover   │  │ • ETH/USD    │  │ • Summary │ │       │
│  │  │   positions  │  │ • BTC/USD    │  │   metrics │ │       │
│  │  │ • Classify   │  │ • Historical │  │ • APR     │ │       │
│  │  │   events     │  │   prices     │  │   calc    │ │       │
│  │  │ • Calculate  │  │ • Fallback   │  │ • Events  │ │       │
│  │  │   USD values │  │   to current │  │   query   │ │       │
│  │  └──────┬───────┘  └──────┬───────┘  └─────┬─────┘ │       │
│  │         │                  │                │       │       │
│  └─────────┼──────────────────┼────────────────┼───────┘       │
│            │                  │                │               │
└────────────┼──────────────────┼────────────────┼───────────────┘
             │                  │                │
             │ RPC Calls        │ RPC Calls      │ SQL Queries
             │                  │                │
    ┌────────▼──────────┐  ┌────▼────────┐  ┌───▼──────────────┐
    │   Arbitrum One    │  │  Chainlink  │  │   PostgreSQL     │
    │                   │  │             │  │                  │
    │ Uniswap v3:       │  │ Price Feeds:│  │ Tables:          │
    │ • Position Mgr    │  │ • ETH/USD   │  │ • portfolios     │
    │ • Transfer events │  │ • BTC/USD   │  │ • events         │
    │ • Increase events │  │             │  │                  │
    │ • Decrease events │  │             │  │ Indexes:         │
    │ • Collect events  │  │             │  │ • portfolio_id   │
    │                   │  │             │  │ • kind           │
    │ Pool:             │  │             │  │ • timestamp      │
    │ • WBTC/ETH 0.3%   │  │             │  │                  │
    └───────────────────┘  └─────────────┘  └──────────────────┘
```

## Data Flow

### 1. Indexing Flow

```
User Input (Address)
    │
    ▼
POST /api/portfolios/:address/reindex
    │
    ▼
Indexer Service
    │
    ├─► Query Transfer events → Get tokenIds
    │
    ├─► Filter WBTC/ETH positions → positions(tokenId)
    │
    ├─► For each position:
    │   ├─► Query IncreaseLiquidity → DEPOSIT events
    │   ├─► Query DecreaseLiquidity → WITHDRAW events
    │   └─► Query Collect → INCOME events
    │
    ├─► For each event:
    │   ├─► Get block timestamp
    │   ├─► Query Chainlink for historical price
    │   └─► Calculate USD value
    │
    └─► Save events to database
        │
        ▼
    Success Response
```

### 2. Summary Calculation Flow

```
GET /api/portfolios/:address/summary
    │
    ▼
Analytics Service
    │
    ├─► Query total DEPOSIT events → totalDeposited
    ├─► Query total WITHDRAW events → totalWithdrawn
    ├─► Query total INCOME events → feesEarned
    │
    ├─► Calculate netProfit
    │   = feesEarned - (totalWithdrawn - totalDeposited)
    │
    ├─► Query INCOME last 30 days → incomeLast30Days
    ├─► Query INCOME last 90 days → incomeLast90Days
    │
    ├─► Calculate avgCapital30d (time-weighted)
    │
    ├─► Calculate APR
    │   = (incomeLast30Days / avgCapital30d) × (365/30) × 100
    │
    └─► Calculate safeWithdrawal
        = (incomeLast90Days / 3) × 0.7
        │
        ▼
    Return summary object
```

## Component Interaction

### Backend Components

```
┌────────────────────────────────────────────────────────────┐
│                      Express Server                        │
│                                                            │
│  ┌──────────────┐         ┌────────────────────────────┐  │
│  │   Routes     │────────▶│   Services                 │  │
│  │              │         │                            │  │
│  │ • Validation │         │ ┌────────────────────────┐ │  │
│  │ • Error      │         │ │   Indexer              │ │  │
│  │   handling   │         │ │                        │ │  │
│  └──────┬───────┘         │ │ • findTokenIds()       │ │  │
│         │                 │ │ • filterWbtcEth()      │ │  │
│         │                 │ │ • indexPosition()      │ │  │
│         │                 │ │ • saveEvents()         │ │  │
│         │                 │ └────────────────────────┘ │  │
│         │                 │                            │  │
│         │                 │ ┌────────────────────────┐ │  │
│         │                 │ │   PriceOracle          │ │  │
│         │                 │ │                        │ │  │
│         │                 │ │ • getEthPrice()        │ │  │
│         │                 │ │ • getBtcPrice()        │ │  │
│         │                 │ │ • getWbtcEthValue()    │ │  │
│         │                 │ └────────────────────────┘ │  │
│         │                 │                            │  │
│         │                 │ ┌────────────────────────┐ │  │
│         │                 │ │   Analytics            │ │  │
│         │                 │ │                        │ │  │
│         │                 │ │ • getSummary()         │ │  │
│         │                 │ │ • getEvents()          │ │  │
│         │                 │ │ • calculateAvgCap()    │ │  │
│         └─────────────────┤ └────────────────────────┘ │  │
│                           │                            │  │
│                           └────────────┬───────────────┘  │
│                                        │                  │
│                                        ▼                  │
│                              ┌───────────────────┐        │
│                              │   Database        │        │
│                              │   (PostgreSQL)    │        │
│                              │                   │        │
│                              │ • query()         │        │
│                              │ • getClient()     │        │
│                              │ • pool            │        │
│                              └───────────────────┘        │
└────────────────────────────────────────────────────────────┘
```

## Database Schema Details

```
portfolios
┌─────────────────────────────────────────┐
│ id          BIGSERIAL PRIMARY KEY       │
│ address     TEXT UNIQUE NOT NULL        │
│ created_at  TIMESTAMPTZ DEFAULT now()   │
└─────────────────────────────────────────┘
                    │
                    │ 1
                    │
                    │ N
                    ▼
events
┌─────────────────────────────────────────┐
│ id             BIGSERIAL PRIMARY KEY    │
│ portfolio_id   BIGINT (FK)              │
│ kind           TEXT                     │
│ tx_hash        TEXT                     │
│ log_index      INT                      │
│ block_number   BIGINT                   │
│ ts             TIMESTAMPTZ              │
│ usd            NUMERIC                  │
│ meta           JSONB                    │
│ created_at     TIMESTAMPTZ              │
│                                         │
│ UNIQUE (tx_hash, log_index)            │
└─────────────────────────────────────────┘

Indexes:
• idx_events_portfolio_id (portfolio_id)
• idx_events_kind (kind)
• idx_events_ts (ts)
```

## Docker Container Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                      Docker Host                             │
│                                                              │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  Frontend Container (Port 3000)                       │  │
│  │                                                        │  │
│  │  • Node.js 20                                         │  │
│  │  • Vite dev server                                    │  │
│  │  • React app                                          │  │
│  │  • Hot reload enabled                                 │  │
│  └───────────────────────────────────────────────────────┘  │
│                             │                                │
│                             │ API calls                      │
│                             ▼                                │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  Backend Container (Port 3001)                        │  │
│  │                                                        │  │
│  │  • Node.js 20                                         │  │
│  │  • Express server                                     │  │
│  │  • TypeScript compiled                                │  │
│  │  • Entrypoint script:                                 │  │
│  │    1. Wait for PostgreSQL                             │  │
│  │    2. Run migrations                                  │  │
│  │    3. Start server                                    │  │
│  └───────────────────────────────────────────────────────┘  │
│                             │                                │
│                             │ SQL queries                    │
│                             ▼                                │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  PostgreSQL Container (Port 5432)                     │  │
│  │                                                        │  │
│  │  • PostgreSQL 16                                      │  │
│  │  • Volume: postgres_data                              │  │
│  │  • Health checks enabled                              │  │
│  │  • Auto-initialized database                          │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                              │
└──────────────────────────────────────────────────────────────┘

External Connections:
• Arbitrum RPC (via ARB_RPC_URL)
• Chainlink price feeds (on Arbitrum)
```

## Technology Stack

### Frontend
- **Framework:** React 18
- **Language:** TypeScript
- **Build Tool:** Vite
- **HTTP Client:** Axios
- **Styling:** CSS (custom)

### Backend
- **Runtime:** Node.js 20
- **Framework:** Express
- **Language:** TypeScript
- **Blockchain:** ethers.js v6
- **Database Client:** pg (node-postgres)

### Database
- **RDBMS:** PostgreSQL 16
- **ORM:** None (raw SQL)
- **Migrations:** Custom script

### Infrastructure
- **Containerization:** Docker
- **Orchestration:** Docker Compose
- **Base Images:** Alpine Linux

### External Services
- **Blockchain:** Arbitrum One RPC
- **Price Oracle:** Chainlink (on Arbitrum)
- **Uniswap:** Uniswap v3 Protocol

## Security Layers

```
┌─────────────────────────────────────────┐
│            Security Layers              │
│                                         │
│  1. Input Validation                    │
│     └─ Express JSON parsing             │
│     └─ Required field checks            │
│     └─ Address normalization            │
│                                         │
│  2. SQL Injection Prevention            │
│     └─ Parameterized queries only       │
│     └─ No string concatenation          │
│                                         │
│  3. Database Constraints                │
│     └─ UNIQUE (tx_hash, log_index)      │
│     └─ Foreign key constraints          │
│     └─ NOT NULL constraints             │
│                                         │
│  4. Error Handling                      │
│     └─ Try-catch blocks                 │
│     └─ Proper error responses           │
│     └─ No sensitive data in errors      │
│                                         │
│  5. Container Isolation                 │
│     └─ Separate network spaces          │
│     └─ Limited port exposure            │
│     └─ Read-only file systems           │
│                                         │
│  6. Environment Variables               │
│     └─ Secrets in .env                  │
│     └─ Not committed to git             │
│     └─ Docker secrets support           │
└─────────────────────────────────────────┘
```

## Performance Considerations

### Bottlenecks
1. **RPC Calls** - Most time-consuming operation
2. **Historical Price Queries** - Can be slow for old blocks
3. **Event Queries** - Depends on wallet activity

### Optimizations
1. **Database Indexes** - Fast event queries
2. **START_BLOCK** - Reduce query range
3. **UNIQUE Constraint** - Prevent duplicate processing
4. **Connection Pooling** - Reuse database connections

### Future Improvements
1. Redis caching for positions
2. Background job queue for indexing
3. Incremental indexing (only new events)
4. Batch RPC calls
5. WebSocket for real-time updates
