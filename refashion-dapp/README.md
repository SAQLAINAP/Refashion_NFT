# ReFashion DApp

A minimal React + Aptos dApp to interact with the ReFashion Move module.

## Structure

refashion-dapp/
- frontend/ (React app)
- smart-contract/ (Move module copied from your repo)

## Frontend

1. Install deps

```
cd refashion-dapp/frontend
npm install
```

2. Run dev server

```
npm start
```

3. Use Petra Wallet in your browser. Ensure you're on Aptos Testnet.

## Smart Contract

The Move package is under `smart-contract/`. Build/test with Aptos CLI:

```
cd refashion-dapp/smart-contract
aptos move compile
aptos move test
```

Update `frontend/src/utils.js` `MODULE_ADDRESS` after deployment if your address changes.
