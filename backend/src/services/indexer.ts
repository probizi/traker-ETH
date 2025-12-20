import { ethers } from 'ethers';
import { ADDRESSES, POSITION_MANAGER_ABI } from '../contracts/abis';
import { PriceOracle } from './priceOracle';
import { query } from '../db/config';

interface Event {
  kind: 'DEPOSIT' | 'WITHDRAW' | 'INCOME';
  txHash: string;
  logIndex: number;
  blockNumber: number;
  timestamp: number;
  usd: number;
  meta: any;
}

export class Indexer {
  private provider: ethers.JsonRpcProvider;
  private positionManager: ethers.Contract;
  private priceOracle: PriceOracle;
  private startBlock: number;

  constructor(rpcUrl: string, startBlock: number = 0) {
    this.provider = new ethers.JsonRpcProvider(rpcUrl);
    this.positionManager = new ethers.Contract(
      ADDRESSES.NONFUNGIBLE_POSITION_MANAGER,
      POSITION_MANAGER_ABI,
      this.provider
    );
    this.priceOracle = new PriceOracle(this.provider);
    this.startBlock = startBlock;
  }

  async indexWallet(address: string, portfolioId: number): Promise<void> {
    console.log(`Starting indexing for wallet: ${address}`);

    // Step 1: Find all tokenIds owned by this wallet
    const tokenIds = await this.findTokenIds(address);
    console.log(`Found ${tokenIds.length} token IDs for wallet`);

    if (tokenIds.length === 0) {
      console.log('No positions found for this wallet');
      return;
    }

    // Step 2: Filter for WBTC/ETH positions
    const wbtcEthTokenIds = await this.filterWbtcEthPositions(tokenIds);
    console.log(`Found ${wbtcEthTokenIds.length} WBTC/ETH positions`);

    if (wbtcEthTokenIds.length === 0) {
      console.log('No WBTC/ETH positions found');
      return;
    }

    // Step 3: Index events for each position
    const allEvents: Event[] = [];
    for (const tokenId of wbtcEthTokenIds) {
      const events = await this.indexPosition(tokenId);
      allEvents.push(...events);
    }

    console.log(`Total events collected: ${allEvents.length}`);

    // Step 4: Save events to database
    await this.saveEvents(portfolioId, allEvents);
    console.log('Indexing completed successfully');
  }

  private async findTokenIds(address: string): Promise<bigint[]> {
    const filter = this.positionManager.filters.Transfer(null, address);
    const events = await this.positionManager.queryFilter(filter, this.startBlock);
    
    const tokenIds = new Set<bigint>();
    for (const event of events) {
      if (event.args && event.args.tokenId) {
        tokenIds.add(event.args.tokenId);
      }
    }

    return Array.from(tokenIds);
  }

  private async filterWbtcEthPositions(tokenIds: bigint[]): Promise<bigint[]> {
    const wbtcEthPositions: bigint[] = [];

    for (const tokenId of tokenIds) {
      try {
        const position = await this.positionManager.positions(tokenId);
        const token0 = position.token0.toLowerCase();
        const token1 = position.token1.toLowerCase();

        const isWbtcEth = 
          (token0 === ADDRESSES.WBTC.toLowerCase() && token1 === ADDRESSES.WETH.toLowerCase()) ||
          (token0 === ADDRESSES.WETH.toLowerCase() && token1 === ADDRESSES.WBTC.toLowerCase());

        if (isWbtcEth) {
          wbtcEthPositions.push(tokenId);
        }
      } catch (error) {
        console.warn(`Failed to get position info for tokenId ${tokenId}:`, error);
      }
    }

    return wbtcEthPositions;
  }

  private async indexPosition(tokenId: bigint): Promise<Event[]> {
    console.log(`Indexing position ${tokenId}...`);
    const events: Event[] = [];

    // Get IncreaseLiquidity events (DEPOSIT)
    const increaseFilter = this.positionManager.filters.IncreaseLiquidity(tokenId);
    const increaseEvents = await this.positionManager.queryFilter(increaseFilter, this.startBlock);

    for (const event of increaseEvents) {
      if (!event.args) continue;
      
      const block = await event.getBlock();
      const amount0 = event.args.amount0;
      const amount1 = event.args.amount1;
      
      const { usd, estimated } = await this.priceOracle.getWbtcEthValue(
        amount0,
        amount1,
        block.number
      );

      events.push({
        kind: 'DEPOSIT',
        txHash: event.transactionHash,
        logIndex: event.index,
        blockNumber: block.number,
        timestamp: block.timestamp,
        usd,
        meta: { tokenId: tokenId.toString(), amount0: amount0.toString(), amount1: amount1.toString(), estimated },
      });
    }

    // Get DecreaseLiquidity events (WITHDRAW)
    const decreaseFilter = this.positionManager.filters.DecreaseLiquidity(tokenId);
    const decreaseEvents = await this.positionManager.queryFilter(decreaseFilter, this.startBlock);

    for (const event of decreaseEvents) {
      if (!event.args) continue;
      
      const block = await event.getBlock();
      const amount0 = event.args.amount0;
      const amount1 = event.args.amount1;
      
      const { usd, estimated } = await this.priceOracle.getWbtcEthValue(
        amount0,
        amount1,
        block.number
      );

      events.push({
        kind: 'WITHDRAW',
        txHash: event.transactionHash,
        logIndex: event.index,
        blockNumber: block.number,
        timestamp: block.timestamp,
        usd,
        meta: { tokenId: tokenId.toString(), amount0: amount0.toString(), amount1: amount1.toString(), estimated },
      });
    }

    // Get Collect events (INCOME - fees only)
    const collectFilter = this.positionManager.filters.Collect(tokenId);
    const collectEvents = await this.positionManager.queryFilter(collectFilter, this.startBlock);

    for (const event of collectEvents) {
      if (!event.args) continue;
      
      const txHash = event.transactionHash;
      const block = await event.getBlock();
      
      // Check if there's a corresponding DecreaseLiquidity in the same tx
      const hasDecrease = decreaseEvents.some(e => e.transactionHash === txHash);
      
      if (!hasDecrease) {
        // This is a fee collection (INCOME)
        const amount0 = event.args.amount0;
        const amount1 = event.args.amount1;
        
        const { usd, estimated } = await this.priceOracle.getWbtcEthValue(
          amount0,
          amount1,
          block.number
        );

        events.push({
          kind: 'INCOME',
          txHash: event.transactionHash,
          logIndex: event.index,
          blockNumber: block.number,
          timestamp: block.timestamp,
          usd,
          meta: { tokenId: tokenId.toString(), amount0: amount0.toString(), amount1: amount1.toString(), estimated },
        });
      }
    }

    return events;
  }

  private async saveEvents(portfolioId: number, events: Event[]): Promise<void> {
    for (const event of events) {
      try {
        await query(
          `INSERT INTO events (portfolio_id, kind, tx_hash, log_index, block_number, ts, usd, meta)
           VALUES ($1, $2, $3, $4, $5, to_timestamp($6), $7, $8)
           ON CONFLICT (tx_hash, log_index) DO NOTHING`,
          [
            portfolioId,
            event.kind,
            event.txHash,
            event.logIndex,
            event.blockNumber,
            event.timestamp,
            event.usd,
            JSON.stringify(event.meta),
          ]
        );
      } catch (error) {
        console.error(`Failed to save event:`, error);
      }
    }
  }
}
