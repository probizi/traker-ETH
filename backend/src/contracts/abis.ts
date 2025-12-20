// Arbitrum One addresses
export const ADDRESSES = {
  NONFUNGIBLE_POSITION_MANAGER: '0xC36442b4a4522E871399CD717aBDD847Ab11FE88',
  WBTC_ETH_POOL: '0x2f5e87C9312fa29aed5c179E456625D79015299c', // WBTC/WETH 0.3% pool
  CHAINLINK_ETH_USD: '0x639Fe6ab55C921f74e7fac1ee960C0B6293ba612',
  CHAINLINK_BTC_USD: '0x6ce185860a4963106506C203335A2910413708e9',
  WBTC: '0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f',
  WETH: '0x82aF49447D8a07e3bd95BD0d56f35241523fBab1',
};

// Minimal ABIs for the functions we need
export const POSITION_MANAGER_ABI = [
  'event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)',
  'event IncreaseLiquidity(uint256 indexed tokenId, uint128 liquidity, uint256 amount0, uint256 amount1)',
  'event DecreaseLiquidity(uint256 indexed tokenId, uint128 liquidity, uint256 amount0, uint256 amount1)',
  'event Collect(uint256 indexed tokenId, address recipient, uint256 amount0, uint256 amount1)',
  'function positions(uint256 tokenId) external view returns (uint96 nonce, address operator, address token0, address token1, uint24 fee, int24 tickLower, int24 tickUpper, uint128 liquidity, uint256 feeGrowthInside0LastX128, uint256 feeGrowthInside1LastX128, uint128 tokensOwed0, uint128 tokensOwed1)',
];

export const CHAINLINK_ABI = [
  'function latestRoundData() external view returns (uint80 roundId, int256 answer, uint256 startedAt, uint256 updatedAt, uint80 answeredInRound)',
  'function decimals() external view returns (uint8)',
];
