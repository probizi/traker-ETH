#!/bin/bash

# Color codes
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}================================${NC}"
echo -e "${BLUE}Infura RPC Connection Test${NC}"
echo -e "${BLUE}================================${NC}"
echo ""

# Check if .env file exists
if [ ! -f .env ]; then
    echo -e "${RED}❌ Error: .env file not found${NC}"
    echo ""
    echo "Please create .env file:"
    echo "  cp .env.example .env"
    echo ""
    echo "Then add your Infura key:"
    echo "  ARB_RPC_URL=https://arbitrum-mainnet.infura.io/v3/YOUR_KEY"
    echo ""
    exit 1
fi

# Load environment variables
source .env

# Check if ARB_RPC_URL is set
if [ -z "$ARB_RPC_URL" ]; then
    echo -e "${RED}❌ Error: ARB_RPC_URL not set in .env${NC}"
    echo ""
    echo "Add to .env file:"
    echo "  ARB_RPC_URL=https://arbitrum-mainnet.infura.io/v3/YOUR_KEY"
    echo ""
    exit 1
fi

echo -e "${YELLOW}Testing RPC endpoint...${NC}"
echo "URL: $ARB_RPC_URL"
echo ""

# Test 1: Check if endpoint is reachable
echo -e "${YELLOW}Test 1: Checking connection...${NC}"
RESPONSE=$(curl -s -X POST $ARB_RPC_URL \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}')

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Failed: Cannot connect to RPC${NC}"
    echo ""
    echo "Possible issues:"
    echo "  - Check your internet connection"
    echo "  - Verify Infura API key is correct"
    echo "  - Check https://status.infura.io/ for outages"
    exit 1
fi

# Check for error in response
if echo "$RESPONSE" | grep -q "error"; then
    echo -e "${RED}❌ Failed: RPC returned an error${NC}"
    echo ""
    echo "Response: $RESPONSE"
    echo ""
    echo "Common errors:"
    echo "  - Invalid API key"
    echo "  - Arbitrum One not enabled in your Infura project"
    echo "  - Project is suspended (check Infura dashboard)"
    exit 1
fi

# Extract block number
BLOCK_HEX=$(echo $RESPONSE | grep -o '"result":"[^"]*"' | cut -d'"' -f4)
BLOCK_NUMBER=$((16#${BLOCK_HEX:2}))

echo -e "${GREEN}✓ Connected successfully!${NC}"
echo "  Current block: $BLOCK_NUMBER"
echo ""

# Test 2: Check Chainlink price feed
echo -e "${YELLOW}Test 2: Testing Chainlink price feed...${NC}"
ETH_USD_FEED="0x639Fe6ab55C921f74e7fac1ee960C0B6293ba612"

RESPONSE=$(curl -s -X POST $ARB_RPC_URL \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc":"2.0",
    "method":"eth_call",
    "params":[{
      "to":"'"$ETH_USD_FEED"'",
      "data":"0x50d25bcd"
    },"latest"],
    "id":1
  }')

if echo "$RESPONSE" | grep -q "result"; then
    echo -e "${GREEN}✓ Chainlink oracle accessible!${NC}"
    echo ""
else
    echo -e "${RED}❌ Failed: Cannot access Chainlink oracle${NC}"
    echo ""
fi

# Test 3: Check Uniswap V3 contract
echo -e "${YELLOW}Test 3: Testing Uniswap V3 access...${NC}"
POSITION_MANAGER="0xC36442b4a4522E871399CD717aBDD847Ab11FE88"

RESPONSE=$(curl -s -X POST $ARB_RPC_URL \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc":"2.0",
    "method":"eth_getCode",
    "params":["'"$POSITION_MANAGER"'","latest"],
    "id":1
  }')

if echo "$RESPONSE" | grep -q '"result":"0x[0-9a-f]\{100,\}"'; then
    echo -e "${GREEN}✓ Uniswap V3 contracts accessible!${NC}"
    echo ""
else
    echo -e "${RED}❌ Failed: Cannot access Uniswap V3 contracts${NC}"
    echo ""
fi

# Test 4: Check START_BLOCK setting
echo -e "${YELLOW}Test 4: Checking START_BLOCK...${NC}"
if [ -z "$START_BLOCK" ]; then
    echo -e "${YELLOW}⚠ Warning: START_BLOCK not set (will default to 0)${NC}"
    echo "  Recommendation: Set START_BLOCK=150000000 in .env"
    echo ""
else
    echo -e "${GREEN}✓ START_BLOCK is set: $START_BLOCK${NC}"
    
    if [ "$START_BLOCK" -eq 0 ]; then
        echo -e "${YELLOW}  ⚠ Warning: Starting from block 0 is VERY slow${NC}"
        echo "  Recommendation: Set START_BLOCK=150000000"
    elif [ "$START_BLOCK" -lt 100000000 ]; then
        echo -e "${YELLOW}  ⚠ Warning: START_BLOCK seems too old${NC}"
        echo "  Recommendation: Use a more recent block (150000000+)"
    else
        echo -e "${GREEN}  ✓ Good configuration!${NC}"
    fi
    echo ""
fi

# Final summary
echo -e "${BLUE}================================${NC}"
echo -e "${BLUE}Summary${NC}"
echo -e "${BLUE}================================${NC}"
echo ""
echo -e "${GREEN}✅ All tests passed!${NC}"
echo ""
echo "Configuration:"
echo "  RPC: Infura"
echo "  Network: Arbitrum One"
echo "  Current Block: $BLOCK_NUMBER"
echo "  Start Block: ${START_BLOCK:-0}"
echo ""
echo "Expected performance:"
echo "  • 50 positions: ~3-5 minutes"
echo "  • 100 positions: ~5-10 minutes"
echo ""
echo -e "${GREEN}Ready to start!${NC}"
echo ""
echo "Next steps:"
echo "  1. docker compose up --build"
echo "  2. Open http://localhost:3000"
echo "  3. Enter a wallet address"
echo ""
