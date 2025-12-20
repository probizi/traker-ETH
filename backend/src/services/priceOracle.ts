import { ethers } from 'ethers';
import { ADDRESSES, CHAINLINK_ABI } from '../contracts/abis';

export class PriceOracle {
  private provider: ethers.JsonRpcProvider;
  private ethUsdFeed: ethers.Contract;
  private btcUsdFeed: ethers.Contract;

  constructor(provider: ethers.JsonRpcProvider) {
    this.provider = provider;
    this.ethUsdFeed = new ethers.Contract(
      ADDRESSES.CHAINLINK_ETH_USD,
      CHAINLINK_ABI,
      provider
    );
    this.btcUsdFeed = new ethers.Contract(
      ADDRESSES.CHAINLINK_BTC_USD,
      CHAINLINK_ABI,
      provider
    );
  }

  async getEthPrice(blockNumber?: number): Promise<{ price: number; estimated: boolean }> {
    try {
      const overrides = blockNumber ? { blockTag: blockNumber } : {};
      const [, answer] = await this.ethUsdFeed.latestRoundData(overrides);
      const decimals = await this.ethUsdFeed.decimals();
      const price = Number(answer) / Math.pow(10, Number(decimals));
      return { price, estimated: false };
    } catch (error) {
      console.warn(`Failed to get historical ETH price at block ${blockNumber}, using current price:`, error);
      try {
        const [, answer] = await this.ethUsdFeed.latestRoundData();
        const decimals = await this.ethUsdFeed.decimals();
        const price = Number(answer) / Math.pow(10, Number(decimals));
        return { price, estimated: true };
      } catch (currentError) {
        console.error('Failed to get current ETH price:', currentError);
        throw currentError;
      }
    }
  }

  async getBtcPrice(blockNumber?: number): Promise<{ price: number; estimated: boolean }> {
    try {
      const overrides = blockNumber ? { blockTag: blockNumber } : {};
      const [, answer] = await this.btcUsdFeed.latestRoundData(overrides);
      const decimals = await this.btcUsdFeed.decimals();
      const price = Number(answer) / Math.pow(10, Number(decimals));
      return { price, estimated: false };
    } catch (error) {
      console.warn(`Failed to get historical BTC price at block ${blockNumber}, using current price:`, error);
      try {
        const [, answer] = await this.btcUsdFeed.latestRoundData();
        const decimals = await this.btcUsdFeed.decimals();
        const price = Number(answer) / Math.pow(10, Number(decimals));
        return { price, estimated: true };
      } catch (currentError) {
        console.error('Failed to get current BTC price:', currentError);
        throw currentError;
      }
    }
  }

  async getWbtcEthValue(
    wbtcAmount: bigint,
    ethAmount: bigint,
    blockNumber?: number
  ): Promise<{ usd: number; estimated: boolean }> {
    const [btcPrice, ethPrice] = await Promise.all([
      this.getBtcPrice(blockNumber),
      this.getEthPrice(blockNumber),
    ]);

    const wbtcUsd = (Number(wbtcAmount) / 1e8) * btcPrice.price;
    const ethUsd = (Number(ethAmount) / 1e18) * ethPrice.price;
    const totalUsd = wbtcUsd + ethUsd;
    const estimated = btcPrice.estimated || ethPrice.estimated;

    return { usd: totalUsd, estimated };
  }
}
