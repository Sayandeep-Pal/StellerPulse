# Stellar Wallet App

A simple Stellar wallet application built with React, Vite, and Freighter wallet integration.

## Features

- 🔐 **Connect Wallet**: Connect your Freighter wallet to the app
- 💸 **Send XLM**: Send Stellar Lumens (XLM) to any Stellar address
- 📜 **Transaction History**: View your recent transactions with details
- 💰 **Balance Display**: See your current XLM balance in real-time
- 🔄 **Auto Refresh**: Refresh your balance and transactions anytime

## Prerequisites

1. Install [Freighter Wallet](https://www.freighter.app/) browser extension
2. Create or import a Stellar account in Freighter
3. Switch to **Testnet** in Freighter settings
4. Get testnet XLM from [Stellar Laboratory Friendbot](https://laboratory.stellar.org/#account-creator?network=test)

## Installation

```bash
# Install dependencies
pnpm install

# Start development server
pnpm run dev
```

## Usage

1. **Connect Wallet**
   - Click "Connect Freighter Wallet" button
   - Approve the connection in Freighter popup
   - Your public key and balance will be displayed

2. **Send XLM**
   - Enter recipient's Stellar address (starts with G...)
   - Enter amount to send
   - (Optional) Add a memo
   - Click "Send XLM"
   - Confirm transaction in Freighter popup

3. **View Transactions**
   - Scroll down to see recent transactions
   - View transaction details on Stellar Expert by clicking the link
   - Transactions show as "Sent" or "Received" with amounts

## Network Configuration

Currently configured for **Stellar Testnet**. To switch to mainnet:

1. Update `HORIZON_URL` in `App.jsx`:
   ```javascript
   const HORIZON_URL = 'https://horizon.stellar.org';
   const NETWORK_PASSPHRASE = StellarSdk.Networks.PUBLIC;
   ```

2. Switch Freighter to Mainnet in extension settings

## Tech Stack

- **React 19** - UI framework
- **Vite** - Build tool
- **Tailwind CSS 4** - Styling
- **Stellar SDK** - Blockchain interaction
- **Freighter API** - Wallet integration

## Important Notes

⚠️ **Testnet Only**: This app is configured for testnet. Double-check before deploying to production.

⚠️ **Security**: Never share your secret key. Freighter handles all signing securely.

⚠️ **Minimum Balance**: Stellar accounts require a minimum balance of 1 XLM to remain active.

## Resources

- [Stellar Documentation](https://developers.stellar.org/)
- [Freighter Wallet Guide](https://developers.stellar.org/docs/build/guides/freighter)
- [Stellar Expert (Testnet)](https://stellar.expert/explorer/testnet)
- [Stellar Laboratory](https://laboratory.stellar.org/)

## License

MIT
