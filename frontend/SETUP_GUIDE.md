# SureD Frontend Setup Guide

This guide describes how to install and run the React/Vite frontend that currently exists in this repository. It is not a generic shadcn/ui installation tutorial.

## Requirements

- Node.js 22 (the version used by the repository's GitHub Actions workflows).
- npm.
- The SureD backend running and connected to MongoDB for authenticated API features.

## Install dependencies

From the repository root:

```bash
cd frontend
npm ci
```

Use `npm ci` to install the exact dependency versions recorded in `package-lock.json`.

## Configure environment variables

Create `frontend/.env` from the tracked example:

```bash
# From the repository root
cp frontend/.env.example frontend/.env
```

On Windows PowerShell:

```powershell
Copy-Item frontend/.env.example frontend/.env
```

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Backend API base URL, including the `/api` prefix. Local example: `http://127.0.0.1:5000/api`. |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth client ID used by the frontend; it must match the backend `GOOGLE_CLIENT_ID`. |
| `VITE_CONTRACT_ID` | Soroban contract ID used by the blockchain client when configured. |
| `VITE_SOROBAN_RPC` | Soroban RPC endpoint. The example points to Stellar Testnet. |
| `VITE_NETWORK_PASSPHRASE` | Stellar network passphrase; keep it consistent with the selected network. |

**Security:** Vite embeds `VITE_*` values into browser assets. Never place private keys, JWT secrets, database credentials, email-provider credentials, or other secrets in frontend environment variables.

## Start the frontend

Start the backend separately first, then run:

```bash
cd frontend
npm run dev
```

Vite normally serves the application at `http://localhost:5173`.

To create and inspect a production build:

```bash
npm run lint
npm run build
npm run preview
```

## Current feature restrictions

The security-hardening baseline intentionally disables frontend live escrow signing. The backend also rejects escrow mutation routes until it can independently verify the Soroban transaction and resulting contract state.

Other current limitations:

- Email/password registration is unavailable until email verification delivery and confirmation are implemented.
- Password recovery is unavailable until secure one-time recovery tokens and email delivery are implemented.
- A connected or saved wallet address is not proof of ownership. Wallet-dependent access requires server-verified wallet ownership and is currently restricted.
- Do not add a frontend environment flag or client-side bypass to re-enable escrow mutations.

These restrictions are documented in the repository [SECURITY.md](../SECURITY.md). They are deliberate safety controls, not frontend configuration problems.

## Frontend quality checks

The frontend GitHub Actions workflow runs:

```bash
npm ci
npm run lint
npm run build
```

A successful build verifies frontend compilation and linting; it does not verify live wallet signing, backend transaction verification, or the complete escrow lifecycle.
