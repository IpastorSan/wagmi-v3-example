# ExperimentalNFT Contract

Simple ERC-721 contract for testing wagmi v3 write flows on Base Sepolia.

## Deployed Contract

- **Address**: `0xBc4Cb278C294A17b75E0b8AD9d3cc26973C438ba`
- **Network**: Base Sepolia (Chain ID: 84532)
- **Verified on BaseScan**: [View on BaseScan](https://sepolia.basescan.org/address/0xbc4cb278c294a17b75e0b8ad9d3cc26973c438ba)

## Prerequisites

- [Foundry](https://book.getfoundry.sh/getting-started/installation) installed
- Base Sepolia ETH for deployment gas (get from [Coinbase Faucet](https://www.coinbase.com/faucets/base-ethereum-sepolia-faucet))
- Private key of a wallet with Base Sepolia ETH

## Contract Features

- **Free minting**: `mint(address to)` and `mintToSelf()` functions
- **ERC-721 Enumerable**: Supports `tokenOfOwnerByIndex` for listing user's NFTs
- **Ownable**: Owner can update base URI for metadata
- **On-chain metadata**: Uses RoboHash for unique robot avatars

## Setup

1. Install dependencies:
   ```bash
   make install
   ```

2. Create a `.env` file with your credentials:
   ```bash
   PRIVATE_KEY=your_private_key_here
   BASESCAN_API_KEY=your_basescan_api_key
   DEPLOYED_ADDRESS=0xBc4Cb278C294A17b75E0b8AD9d3cc26973C438ba
   ```

## Commands

### Build

```bash
make build
```

### Deploy

Deploy to Base Sepolia:

```bash
make deploy
```

### Verify

Verify the contract on BaseScan:

```bash
make verify
```

### Test

Run tests:

```bash
make test
```

## Frontend Integration

Update `.env` in the project root:
```
NEXT_PUBLIC_NFT_CONTRACT_ADDRESS=0xBc4Cb278C294A17b75E0b8AD9d3cc26973C438ba
```

The ABI is exported at `src/lib/nft-contract.ts` for frontend use with viem.
