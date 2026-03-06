# 🚀 StellarFund — Decentralized Crowdfunding on Stellar

> **Fund the future. Transparent. Trustless. Unstoppable.**

StellarFund is a full-stack decentralized crowdfunding platform built on the Stellar network using **Soroban smart contracts**. Users can create campaigns with funding goals and deadlines, back projects with XLM via their **Freighter wallet**, and the smart contract automatically handles fund release or refunds based on campaign outcomes.

## 🌐 Live on Stellar Testnet

**Contract ID:** `CCFQWVYVVOT6TYS2GZ5SK6FX4N44G4YPPCJHNLK4MZXAPKFQOI6X3ZNR`

🔗 [View on Stellar Explorer](https://lab.stellar.org/r/testnet/contract/CCFQWVYVVOT6TYS2GZ5SK6FX4N44G4YPPCJHNLK4MZXAPKFQOI6X3ZNR)

---

## ✨ Features

- 🎯 **Create Campaigns** — Set a funding goal, deadline, and description
- 💸 **Fund with XLM** — Back campaigns through the Freighter browser wallet
- 🔒 **Smart Contract Security** — Funds held by Soroban contract, not a centralized party
- ✅ **Auto Withdraw** — Creators withdraw funds after successful campaigns
- 🔄 **Auto Refund** — Backers reclaim funds if goals aren't met
- 📊 **Live Dashboard** — Real-time stats on campaigns, raised amounts, and backers
- 🖥️ **Matrix-Themed UI** — Cyberpunk/Matrix movie inspired design with digital rain

---

## 🏗️ Architecture

```
stellarfund/
├── contracts/
│   └── crowdfund/           # Soroban smart contract (Rust)
│       ├── Cargo.toml
│       └── src/
│           ├── lib.rs       # Contract logic (initialize, fund, withdraw, refund)
│           └── test.rs      # Unit tests
├── frontend/                # React + Vite frontend
│   ├── src/
│   │   ├── App.jsx          # Main application
│   │   ├── index.css        # Matrix theme design system
│   │   ├── components/      # React components
│   │   │   ├── MatrixRain.jsx
│   │   │   ├── Hero.jsx
│   │   │   ├── WalletConnect.jsx
│   │   │   ├── CampaignCard.jsx
│   │   │   ├── CampaignDetail.jsx
│   │   │   ├── CreateCampaign.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   └── TerminalLog.jsx
│   │   └── lib/             # Stellar SDK integration
│   │       ├── stellar.js
│   │       └── freighter.js
│   └── package.json
├── Cargo.toml               # Rust workspace config
└── README.md
```

---

## 📋 Prerequisites

- **Rust** (≥ 1.80) — [Install Rust](https://rustup.rs)
- **Node.js** (≥ 18) — [Install Node.js](https://nodejs.org)
- **Stellar CLI** — `cargo install --locked stellar-cli`
- **Freighter Wallet** — [Install browser extension](https://freighter.app)
- WASM target: `rustup target add wasm32-unknown-unknown`

---

## 🚀 Setup & Installation

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/stellarfund.git
cd stellarfund
```

### 2. Build the Smart Contract

```bash
# Build the Soroban contract to WASM
stellar contract build

# Run unit tests
cargo test
```

### 3. Deploy to Stellar Testnet

```bash
# Generate a deployment identity
stellar keys generate --global deployer --network testnet

# Fund the account via Friendbot
curl "https://friendbot.stellar.org/?addr=$(stellar keys address deployer)"

# Deploy the contract
stellar contract deploy \
  --wasm target/wasm32-unknown-unknown/release/crowdfund.wasm \
  --source deployer \
  --network testnet
```

Save the returned **Contract ID** — you'll need it for the frontend.

### 4. Initialize a Campaign (CLI)

```bash
stellar contract invoke \
  --id <CONTRACT_ID> \
  --source deployer \
  --network testnet \
  -- initialize \
  --creator <YOUR_PUBLIC_KEY> \
  --token <XLM_SAC_ADDRESS> \
  --target_amount 10000000000 \
  --deadline 1735689600 \
  --title "My Campaign" \
  --description "A test campaign"
```

### 5. Run the Frontend

```bash
cd frontend
npm install
npm run dev
```

The app will be available at `http://localhost:5173`.

### 6. Configure Freighter Wallet

1. Install the [Freighter extension](https://freighter.app)
2. Switch to **Testnet** in Freighter settings
3. Fund your testnet account using [Stellar Friendbot](https://friendbot.stellar.org)
4. Click **Connect Wallet** in the StellarFund UI

---

## 📜 Smart Contract API

| Function | Description | Auth Required |
|----------|-------------|---------------|
| `initialize(creator, token, target_amount, deadline, title, description)` | Create a new campaign | Creator |
| `fund(funder, amount)` | Pledge tokens to a campaign | Funder |
| `withdraw()` | Creator withdraws funds (goal met + deadline passed) | Creator |
| `refund(funder)` | Backer reclaims pledge (goal NOT met + deadline passed) | Funder |
| `get_status()` | Returns Active / Successful / Failed | None |
| `get_total_raised()` | Total amount pledged | None |
| `get_target()` | Campaign goal amount | None |
| `get_deadline()` | Campaign deadline timestamp | None |
| `get_pledge(funder)` | A funder's pledge amount | None |
| `get_creator()` | Campaign creator address | None |

---

## 🧪 Testing

### Smart Contract Unit Tests

```bash
cargo test
```

Tests cover:
- ✅ Campaign initialization
- ✅ Funding by multiple backers
- ✅ Successful campaign withdrawal
- ✅ Failed campaign refunds
- ✅ Edge case: funding after deadline (should fail)
- ✅ Edge case: withdrawal before deadline (should fail)

### Frontend Development

```bash
cd frontend
npm run dev
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Smart Contract** | Rust + Soroban SDK |
| **Contract Runtime** | WebAssembly (WASM) |
| **Blockchain** | Stellar Network (Testnet) |
| **Frontend** | React 18 + Vite |
| **Wallet** | Freighter (via `@stellar/freighter-api`) |
| **Stellar SDK** | `@stellar/stellar-sdk` |
| **Styling** | Custom CSS (Matrix theme) |

---

## 🎨 Design

The UI is inspired by **The Matrix (1999)** movie aesthetic:
- Pure black background with green digital rain animation
- Monospace terminal fonts (Share Tech Mono)
- Display font (Orbitron) for headings
- Glassmorphism cards with green glow effects
- Scanline CRT overlay
- Terminal-style system log
- Blinking cursor typing animation

---

## 📄 License

MIT License — feel free to use, modify, and distribute.

---

## 🙏 Acknowledgments

- [Stellar Development Foundation](https://stellar.org) for the Stellar network and Soroban
- [Freighter](https://freighter.app) for the browser wallet
- The Matrix (1999) for design inspiration

---

> Built with ❤️ on the Stellar Network
