# Sample Wallet Addresses for Testing

Here are some public wallet addresses you can use to test the application:

## Known Uniswap v3 LP Addresses

These addresses are known to have active Uniswap v3 positions (though not necessarily WBTC/ETH on Arbitrum):

1. **Uniswap V3 Router**: `0x68b3465833fb72A70ecDF485E0e4C7bD8665Fc45`
2. **Sample LP Address 1**: `0x...` (add known addresses here)

## How to Find Test Addresses

1. Visit [Arbiscan](https://arbiscan.io/)
2. Search for the Uniswap V3 NonfungiblePositionManager contract: `0xC36442b4a4522E871399CD717aBDD847Ab11FE88`
3. Look at recent "Transfer" events to find wallet addresses
4. Filter for addresses that have multiple position-related transactions

## Testing Notes

- The indexing process can take 5-15 minutes depending on the number of positions
- If a wallet has no WBTC/ETH positions, you'll see an empty state (this is expected)
- Public RPC endpoints may be slow; consider using a private endpoint for testing

## Creating Your Own Test Position

To create your own WBTC/ETH position on Arbitrum:

1. Get some WBTC and ETH on Arbitrum
2. Visit [Uniswap Interface](https://app.uniswap.org/)
3. Connect your wallet
4. Navigate to Pool → New Position
5. Select WBTC/ETH pool (0.3% fee tier)
6. Provide liquidity
7. Use your wallet address in this application
