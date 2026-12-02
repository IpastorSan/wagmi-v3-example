# Wagmi v3 Mint Lab

This repo was built to validate the wagmi v3 migration in a realistic, repeatable way. The articles in this series ([reading](https://ignaciopastorsanchez.com/blog/how-to-read-from-a-smart-contract-using-wagmi-v3), [writing](https://ignaciopastorsanchez.com/blog/how-to-call-a-smart-contract-using-wagmis-usewritecontract-hook), [events](https://ignaciopastorsanchez.com/blog/how-to-listen-for-and-parse-smart-contract-events-using-wagmi-v3)) focus on the new v3 hook patterns, so this project keeps a real contract, a focused UI, and the write flow in sync to catch issues early.

At the time of writing, wagmi v3 moved connectors into optional peer dependencies. That change improves dependency control but means many wallet button libraries still target wagmi v2. To avoid blocking the v3 workflow, this project uses a small custom injected-only connect button.

## What is inside

- **Frontend**: [Next.js](https://nextjs.org/) + [shadcn/ui](https://ui.shadcn.com/) for a clean, test-focused UI
- **Wagmi v3 flow**: write + receipt handling with `useWriteContract` and `useWaitForTransactionReceipt`
- **Mock contract**: a simple ERC-721 deployed to Base Sepolia
- **Foundry project**: `experimentalNFT/` for redeploying the contract

## Getting started

Run the dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Getting Base Sepolia ETH

To mint NFTs or deploy contracts, you need testnet ETH on Base Sepolia:

- [Coinbase Faucet](https://www.coinbase.com/faucets/base-ethereum-sepolia-faucet) - requires Coinbase account
- [Alchemy Faucet](https://www.alchemy.com/faucets/base-sepolia) - requires Alchemy account
- [QuickNode Faucet](https://faucet.quicknode.com/base/sepolia) - requires QuickNode account

## Contract setup (Foundry)

The mock contract lives in `experimentalNFT/` and is deployed on Base Sepolia.

- **Address**: `0xBc4Cb278C294A17b75E0b8AD9d3cc26973C438ba`
- **Verified**: [View on BaseScan](https://sepolia.basescan.org/address/0xbc4cb278c294a17b75e0b8ad9d3cc26973c438ba)

To redeploy or work with the contract:

```bash
cd experimentalNFT
make install   # Install dependencies
make build     # Build the contract
make deploy    # Deploy to Base Sepolia
make verify    # Verify on BaseScan
```

See `experimentalNFT/README.md` for full setup instructions.

## Why a custom connect button

wagmi v3 requires connector SDKs to be installed explicitly. Major wallet UI kits are still updating to the new model, so the project uses a minimal injected-only button built with `useConnect`, `useConnection`, and `useDisconnect` until v3 support stabilizes.

## Relevant code

- UI shell and layout: `app/page.tsx`
- wagmi setup: `app/Web3Provider.tsx`
- connect button: `components/ConnectWalletButton.tsx`
- contract config: `lib/nft-contract.ts`
