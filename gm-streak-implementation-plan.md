# GM Streak App — Implementation Plan

A daily check-in mini app on Base. No backend. No database. Just a contract and a frontend.

---

## Overview

| Layer | Tech |
|---|---|
| Smart Contract | Solidity + Hardhat |
| Frontend | Next.js + Tailwind |
| Wallet | wagmi + viem |
| Chain | Base Mainnet (testnet first) |
| Gas | Coinbase Paymaster (sponsored) |

---

## Phase 1 — Smart Contract

**File:** `contracts/GMStreak.sol`

### Data

```solidity
struct User {
    uint256 streak;
    uint256 longestStreak;
    uint256 lastGM;
    uint256 totalGM;
}

mapping(address => User) public users;

event GM(address indexed user, uint256 streak);
```

### Core Logic (`gm()`)

- First time → streak = 1
- Within 24–48h window → streak += 1
- Over 48h → streak resets to 1
- Under 24h → revert ("Already GM'd today")
- Always update `lastGM`, `totalGM`, `longestStreak`

### Read Functions

```solidity
function getUser(address _addr) external view returns (User memory)
function canGM(address _addr) external view returns (bool)
function timeUntilNextGM(address _addr) external view returns (uint256)
```

### Deploy Steps

1. Write and test contract locally with Hardhat
2. Deploy to Base Sepolia (testnet)
3. Verify on Basescan
4. Deploy to Base Mainnet

---

## Phase 2 — Frontend

### Pages / Screens

**Home (single page app)**

- Connect wallet button
- Big **GM** button (disabled if already GM'd today)
- User stats card: current streak, longest streak, total GMs
- Countdown timer to next GM window
- Recent GM feed from contract events (top streaks)

### Key Components

```
/components
  GMButton.tsx       — main action button + state handling
  StatsCard.tsx      — streak / total GM display
  Countdown.tsx      — time until next GM
  Leaderboard.tsx    — reads GM events, shows top streaks
  ConnectWallet.tsx  — wagmi wallet connection
```

### Contract Interaction

```ts
// Read
const user = useReadContract({ abi, address, functionName: 'getUser', args: [wallet] })
const canGM = useReadContract({ abi, address, functionName: 'canGM', args: [wallet] })

// Write
const { writeContract } = useWriteContract()
writeContract({ abi, address, functionName: 'gm' })
```

### Leaderboard (no backend)

Read past `GM` events from the chain using `viem`:

```ts
const logs = await publicClient.getLogs({
  address: CONTRACT_ADDRESS,
  event: parseAbiItem('event GM(address indexed user, uint256 streak)'),
  fromBlock: DEPLOY_BLOCK,
})
```

Group by address, take highest streak per address, sort descending.

---

## Phase 3 — Gas Sponsorship

Use **Coinbase Paymaster** so users GM for free.

- Set up a Paymaster policy on the Coinbase Developer Platform
- Wrap transactions with account abstraction via wagmi + EIP-4337
- Users never see a gas prompt

This is critical for daily retention.

---

## Phase 4 — Mini App Shell (Base App)

- Wrap the Next.js app in a Base mini app manifest
- Add `farcaster:frame` meta tags for Farcaster embed support
- Add a **Share** button that generates a pre-filled cast:
  > "Day 🔥{streak} streak on GM App — who's keeping up? {url}"

---

## What's Out of Scope (Keep It Simple)

The following features are **skipped for v1** to keep things shippable:

- NFT badges
- Streak freeze
- Friend squads
- Daily quotes / random rewards
- XP / ranks

These can be added in v2 once users are using it daily.

---

## Folder Structure

```
gm-streak/
├── contracts/
│   ├── GMStreak.sol
│   └── hardhat.config.ts
├── frontend/
│   ├── app/
│   │   └── page.tsx
│   ├── components/
│   │   ├── GMButton.tsx
│   │   ├── StatsCard.tsx
│   │   ├── Countdown.tsx
│   │   ├── Leaderboard.tsx
│   │   └── ConnectWallet.tsx
│   ├── lib/
│   │   ├── contract.ts     ← ABI + address
│   │   └── events.ts       ← leaderboard logic
│   └── wagmi.config.ts
└── README.md
```

---

## Build Order

1. **Write + test contract** locally (Hardhat)
2. **Deploy to Base Sepolia**, test with a real wallet
3. **Build frontend** — connect wallet → GM button → stats
4. **Add leaderboard** from event logs
5. **Set up Paymaster** for free gas
6. **Deploy frontend** to Vercel
7. **Submit as Base mini app**

---

## Timeline (solo dev)

| Day | Task |
|---|---|
| 1 | Contract written + unit tested |
| 2 | Deployed to testnet, frontend scaffolded |
| 3 | GM button + stats working end-to-end |
| 4 | Leaderboard + share card |
| 5 | Paymaster integration + mainnet deploy |
| 6 | Polish UI, submit to Base App |
