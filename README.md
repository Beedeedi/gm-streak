# GM Streak — Daily Onchain Check-in Mini App on Base

GM Streak is a premium daily check-in mini-application built on **Base**. It allows users to connect their Web3 wallets, claim daily check-ins (GMs), track their streak length, and view a global competitive leaderboard. 

To maximize user experience, the application utilizes **ERC-7677 Paymaster capabilities** through Coinbase Smart Wallet to provide **gasless (sponsored) check-ins**.

---

## Repository Structure

```bash
gm-streak/
├── contracts/          # Hardhat Smart Contract Layer
│   ├── contracts/      # GMStreak.sol Solidity contract
│   ├── ignition/       # Hardhat Ignition deployment modules
│   └── test/           # TypeScript test suite (100% coverage)
└── frontend/           # Next.js 16 + Tailwind CSS v4 Client Dashboard
    ├── app/            # Next.js pages & API routes (Paymaster Proxy)
    ├── components/     # Visual blocks (GMButton, StatsCard, Countdown, Leaderboard)
    └── lib/            # Contract interfaces, ABI, and event logs helper
```

---

## Key Features

- **Onchain Streaks**: Claim GMs once every 24 hours. A cooldown timer starts instantly. If you go more than 48 hours without checking in, your streak automatically resets.
- **Gasless Transactions**: Fully supports Coinbase Paymaster sponsorship. If a user connects using a Coinbase Smart Wallet, transaction gas fees are sponsored and free of charge.
- **Live Leaderboard**: Aggregates `GM` log events from the blockchain using a Viem client to display rankings by current streak lengths.
- **Social Integration**: Easily cast or tweet your current day streak to Warpcast (Farcaster) or X (Twitter).
- **Farcaster Mini App v2 Compliant**: Ready to embed inside Farcaster clients with frame metadata and a verified manifest.

---

## Tech Stack

### Smart Contracts
- **Solidity** v0.8.28
- **Hardhat** for development, testing, and deployment
- **TypeScript** & **Ethers** for testing assertion

### Frontend
- **Next.js 16** (App Router)
- **Tailwind CSS v4** (Modern variables & responsive layout)
- **Wagmi** v2 & **Viem** for contract reading/writing
- **Coinbase OnchainKit** v1.1.2 for Coinbase Smart Wallet identity & connection
- **Canvas Confetti** for rewarding user accomplishments

---

## Getting Started

### 1. Smart Contracts

Navigate to the `contracts/` directory:
```bash
cd contracts
```

Install dependencies:
```bash
npm install
```

Configure your environment variables:
Create a `.env` file based on the Hardhat config parameters:
```env
PRIVATE_KEY=your_private_key
BASE_SEPOLIA_RPC=https://sepolia.base.org
BASESCAN_API_KEY=your_etherscan_key
```

Run tests:
```bash
npx hardhat test
```

Compile & Deploy:
```bash
npx hardhat compile
npx hardhat ignition deploy ./ignition/modules/GMStreak.ts --network baseSepolia
```

### 2. Frontend

Navigate to the `frontend/` directory:
```bash
cd ../frontend
```

Install dependencies:
```bash
npm install --legacy-peer-deps
```

Configure environment:
Create a `.env.local` file:
```env
NEXT_PUBLIC_ONCHAINKIT_API_KEY=your_coinbase_cdp_key
PAYMASTER_AND_BUNDLER_URL=https://api.developer.coinbase.com/api/v1/sepolia/mpaymaster
```

Start the development server:
```bash
npm run dev
```

Build for production:
```bash
npm run build
```

---

## Deployed Address (Base Sepolia)
- **GMStreak Contract**: `0x43eaB30c0b96b24d29DC1D7B668007f06b764D9B`
