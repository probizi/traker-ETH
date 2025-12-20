# Technical Decisions & Implementation Notes

## Architecture Decisions

### 1. Entrypoint Script for Migrations

**Problem:** Docker Compose doesn't guarantee services start in correct order or that migrations run successfully.

**Solution:** Created `entrypoint.sh` that:
- Waits for PostgreSQL using `pg_isready`
- Runs migrations with error checking
- Only starts the app if migrations succeed
- Fails fast if anything goes wrong

This ensures **Definition of Done requirement #1**: `docker compose up --build` works from scratch.

### 2. Event Classification Logic

**DEPOSIT Events:**
- Source: `IncreaseLiquidity` events
- Adds capital to the position

**WITHDRAW Events:**
- Source: `DecreaseLiquidity` events
- Removes capital (principal + accrued fees)

**INCOME Events:**
- Source: `Collect` events WITHOUT a `DecreaseLiquidity` in the same transaction
- Pure fee collection (no principal removal)

This classification matches the "dividend-like income" philosophy from the requirements.

### 3. USD Valuation Strategy

**Primary Method:**
- Use Chainlink price feeds with `blockTag` parameter
- Get historical prices at the exact block of each event

**Fallback Method:**
- If historical price unavailable, use current price
- Mark event as `estimated: true` in metadata

**Why Chainlink?**
- On-chain, decentralized oracle
- Historical data via `blockTag`
- Available on Arbitrum
- Reliable for BTC and ETH prices

### 4. Position Discovery

**Step 1:** Find all tokenIds ever transferred to the wallet
- Query `Transfer` events where `to = wallet_address`
- Creates a set of unique tokenIds

**Step 2:** Filter for WBTC/ETH positions
- Call `positions(tokenId)` on NonfungiblePositionManager
- Check if `token0` and `token1` match WBTC and WETH addresses

**Step 3:** Index events for each position
- Query `IncreaseLiquidity`, `DecreaseLiquidity`, and `Collect` events
- Calculate USD values using price oracle
- Save to database with deduplication

### 5. Summary Calculations

**APR (30d Annualized):**
```
APR = (fees_last_30d / avg_capital_30d) × (365 / 30) × 100
```

We calculate time-weighted average capital by tracking deposits and withdrawals over the period.

**Safe Withdrawal:**
```
Safe Withdrawal = (fees_last_90d / 3) × 0.7
```

Takes 70% of average monthly income from last 90 days, leaving 30% buffer for volatility and reinvestment.

### 6. Database Schema

**Portfolios Table:**
- Simple id + address mapping
- One portfolio per unique wallet address

**Events Table:**
- Comprehensive event tracking
- `UNIQUE (tx_hash, log_index)` prevents duplicates
- `meta` JSONB field stores token amounts and metadata
- Indexed on `portfolio_id`, `kind`, and `ts` for fast queries

### 7. Frontend Design

**Key Features:**
- Single-page application (no routing needed for MVP)
- Real-time feedback during indexing
- Empty state handling (no errors when no positions found)
- Responsive design with mobile support
- Direct links to Arbiscan for transaction verification

**UX Decisions:**
- Show loading spinner during indexing
- Display friendly message when no positions found
- Color-coded event types for quick scanning
- Large, readable metrics cards

## Performance Considerations

### 1. RPC Calls

**Challenge:** Indexing requires many RPC calls:
- Transfer event queries
- Position data lookups
- Increase/Decrease/Collect event queries
- Block data for timestamps
- Chainlink price lookups

**Mitigation:**
- Use START_BLOCK environment variable to reduce query range
- Encourage users to use private RPC endpoints
- Consider adding caching layer in future

### 2. Database Queries

**Optimizations:**
- Indexes on frequently queried columns
- UNIQUE constraint prevents duplicate events
- Use of COALESCE for null-safe aggregations
- Efficient time-window queries with PostgreSQL intervals

### 3. Historical Price Queries

**Challenge:** Chainlink historical queries may fail for older blocks.

**Solution:**
- Try historical price first
- Fall back to current price if needed
- Mark estimates in metadata
- Log warnings for transparency

## Security Considerations

### 1. SQL Injection Prevention
- All database queries use parameterized statements
- No string concatenation of user input

### 2. Address Validation
- Addresses normalized to lowercase
- Could add checksum validation in future

### 3. Rate Limiting
- Not implemented in MVP
- Should be added before production deployment

### 4. Input Sanitization
- Express JSON middleware handles parsing
- Basic validation on required fields

## Scalability Considerations

### Current Limitations

1. **Single-threaded indexing:** Events processed sequentially
2. **No caching:** Every reindex hits blockchain/database
3. **No pagination:** Events limited to 200 records

### Future Improvements

1. **Background job queue:** Process indexing asynchronously
2. **Redis caching:** Cache position data and prices
3. **Incremental indexing:** Only fetch new events since last index
4. **Batch processing:** Process multiple positions in parallel
5. **Event pagination:** Support infinite scroll on frontend

## Testing Strategy (Not Implemented in MVP)

Recommended test coverage:

### Unit Tests
- Price oracle calculations
- Event classification logic
- Summary metric calculations

### Integration Tests
- Database migrations
- API endpoints
- Complete indexing flow

### E2E Tests
- Frontend user flows
- Error handling
- Empty states

## Known Limitations

1. **Historical Price Gaps:** Some blocks may not have Chainlink data
2. **Public RPC Limits:** May timeout on wallets with many positions
3. **No Real-time Updates:** Requires manual reindex
4. **Single Pool Only:** WBTC/ETH pool hardcoded
5. **No Error Recovery:** Failed indexing must be restarted manually

## Deployment Checklist (Production)

- [ ] Use private RPC endpoint
- [ ] Add rate limiting
- [ ] Implement proper logging
- [ ] Set up monitoring and alerts
- [ ] Add health check endpoints
- [ ] Configure CORS properly
- [ ] Use environment-specific configs
- [ ] Set up automated backups
- [ ] Add authentication (if needed)
- [ ] Implement error tracking (Sentry, etc.)

## Maintenance Tasks

### Regular
- Monitor RPC usage and costs
- Check database size and performance
- Review error logs
- Update dependencies

### As Needed
- Adjust START_BLOCK for new deployments
- Add support for new pools
- Optimize slow queries
- Handle Chainlink feed updates

## Code Quality

### Principles Followed
- **Separation of concerns:** Services, routes, and database separated
- **Type safety:** TypeScript throughout
- **Error handling:** Try-catch blocks with proper logging
- **Configuration:** Environment variables for all settings
- **Documentation:** Comments where logic is complex

### Areas for Improvement
- Add JSDoc comments
- Implement input validation library (Zod, Joi)
- Add request/response type definitions
- Implement more robust error handling
- Add retry logic for RPC calls

## Conclusion

This MVP implementation prioritizes:
1. **Correctness:** Accurate USD valuation using historical prices
2. **Stability:** Proper migration handling and error checking
3. **Usability:** Clear UI with empty states and loading feedback
4. **Maintainability:** Clean code structure and documentation

The architecture is designed to be extended for future enhancements while maintaining the core stability required for real users.
