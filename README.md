# ReFashion: Move Smart Contract + React DApp

This repository contains a Move smart contract for minting Garment and Discount NFTs on Aptos, and a minimal React frontend to interact with it.

## Repository Structure

```
refashion-smart-contract/
├── Move.toml                         # Root Move package (original)
├── sources/                          # Original Move sources (GarmentNFT.move)
├── refashion-dapp/
│   ├── frontend/                     # React app (Create React App)
│   │   ├── public/
│   │   │   └── index.html
│   │   └── src/
│   │       ├── components/
│   │       │   ├── Layout.jsx
│   │       │   ├── MintingSection.jsx
│   │       │   └── StatsSection.jsx
│   │       ├── hooks/
│   │       │   └── useAptos.js
│   │       ├── utils.js
│   │       ├── App.jsx
│   │       ├── App.css
│   │       └── index.js
│   │
│   └── smart-contract/               # Copied Move package (for convenience)
│       ├── Move.toml
│       └── sources/garment_nft.move
└── README.md                         # This file
```

## Prerequisites

- Node.js 18+ and npm
- Aptos CLI installed and configured (for building/testing/publishing the Move package)
- Petra Wallet browser extension (or any Aptos wallet that injects `window.aptos`)

## Frontend: Run the DApp

1) Install dependencies

```bash
cd refashion-dapp/frontend
npm install
```

2) Start dev server

```bash
npm start
```

3) Open the app in your browser, connect Petra Wallet (Testnet), and interact with:

- Create Collection (run once per account)
- Mint Garment (by numeric ID)
- Mint Discount (by percentage 1–100)
- Stats update via on-chain view functions

### Configuration

- Update the module address after deploying the contract:
  - File: `refashion-dapp/frontend/src/utils.js`
  - Constant: `MODULE_ADDRESS`

Example:
```js
export const MODULE_ADDRESS = '0x<your_published_address>'; // update after publish
```

- Network fullnode is set to Aptos Testnet in `utils.js`. Change if needed.

### Viewing Logs

- On-screen status line (Minting panel) reflects transaction state.
- Browser DevTools Console shows detailed errors from `useAptos.js`.
- Network tab shows RPC requests to the Aptos fullnode.
- Aptos Explorer: copy tx hash from UI and visit
  https://explorer.aptoslabs.com/txn/<HASH>?network=testnet

## Move Contract: Build, Test, Publish

You can work from either the original root package or the copied one in `refashion-dapp/smart-contract/`.

### Build
```bash
cd refashion-dapp/smart-contract
aptos move compile
```

### Test
```bash
aptos move test
```

### Publish

1) Configure your Aptos profile and account
```bash
aptos init --profile my-profile
```

2) Publish the module
```bash
aptos move publish --profile my-profile
```

3) Update the frontend module address
- Edit `refashion-dapp/frontend/src/utils.js` → `MODULE_ADDRESS`
- Refresh the app

## Troubleshooting

- Create Collection fails
  - Ensure your wallet/account is funded with Test APT (use the Testnet faucet via Petra).
  - Confirm `MODULE_ADDRESS` points to the deployed module address.

- Stats don’t update
  - Check browser console for view call errors.
  - Ensure the account you connected is the same one you used for minting.

- Import errors in the frontend
  - We use `aptos` SDK v1.x (`AptosClient`). If you change SDK versions, adjust imports accordingly in `src/hooks/useAptos.js`.

## Development Notes

- We intentionally keep the frontend minimal (no heavy UI libs). Styling is in `App.css`.
- Transactions are sent with `window.aptos.signAndSubmitTransaction` using the entry function payload format.
- View functions are called via `AptosClient.view({ function, type_arguments, arguments })`.

## License

MIT
