<!--
  SureD — repository overview
  Keep feature status synchronized with SECURITY.md and Upcoming/README.md.
-->

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0F172A,50:4C1D95,100:7C3AED&height=210&section=header&text=SureD&fontSize=76&fontColor=FFFFFF&animation=fadeIn&fontAlignY=38&desc=Transparent%20Rental%20Security%20Deposit%20Escrow&descSize=18&descAlignY=60&descColor=C4B5FD" width="100%" alt="SureD — rental security deposit escrow"/>

**A Stellar + Soroban project exploring transparent, programmable rental security deposits.**

[![Upstream](https://img.shields.io/badge/Upstream-Khushal--93%2FSureD-181717?logo=github)](https://github.com/Khushal-93/SureD)
[![Backend CI](https://github.com/Khushal-93/SureD/actions/workflows/backend-security.yml/badge.svg)](https://github.com/Khushal-93/SureD/actions/workflows/backend-security.yml)
[![Frontend CI](https://github.com/Khushal-93/SureD/actions/workflows/frontend-quality.yml/badge.svg)](https://github.com/Khushal-93/SureD/actions/workflows/frontend-quality.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](#license)

[Overview](#overview) · [Architecture](#architecture) · [V1 Contract](#v1-soroban-contract) · [Security](#security-status) · [Setup](#local-development) · [Roadmap](#roadmap)

</div>

> [!WARNING]
> **Development status — 16 December 2026:** SureD is not production-ready and must not be used to hold real deposits. The V1 contract source and application code are present, but live escrow operations are deliberately disabled. Backend escrow mutation routes fail closed with `503 CHAIN_VERIFICATION_REQUIRED`; frontend live escrow signing is disabled. Wallet ownership verification, email/password registration, and password recovery are not available. Read [SECURITY.md](SECURITY.md) before running or deploying the project.

---

## Overview

Rental security deposits can create uncertainty for both tenants and landlords. SureD explores a model in which deposit funds are held and released by a Soroban smart contract according to explicit, verifiable rules rather than relying solely on one party to custody the money.

The current V1 contract models an individual tenant–landlord escrow. The proposed V2 direction extends the product to shared rentals, where multiple tenants can contribute to a common deposit and maintain transparent individual contribution records.

**Important:** SureD is software experimentation, not legal advice or a replacement for a rental agreement. A smart contract cannot independently determine the legal validity of deductions, property condition, or a dispute.

## Current implementation status

| Area | Status | Notes |
|---|---|---|
| Soroban V1 contract | Implemented in source | Individual tenant–landlord escrow state machine and unit tests. |
| React frontend | Implemented | Student and landlord application views are present. |
| Node.js / Express API | Implemented | Authentication, participant-scoped reads, and API security controls. |
| Google sign-in | Supported when configured | ID tokens are verified by the backend. |
| Email/password registration | Disabled | Returns an unavailable response until a secure email-verification flow exists. |
| Password recovery | Disabled | Secure one-time recovery delivery and verification are not implemented. |
| Wallet ownership verification | Not implemented | A connected or saved address is not proof of wallet ownership. |
| Escrow API mutations | Disabled | Backend independently verified Soroban transaction and resulting-state checks are required first. |
| Frontend live escrow signing | Disabled | Kept off until backend verification and chain/database reconciliation are complete. |
| SureD V2 shared rentals | Proposed only | Product and technical planning is documented in [Upcoming/README.md](Upcoming/README.md). |

A successful frontend build or passing backend test suite does not mean live escrow functionality is enabled.

## How the V1 model is designed

The V1 contract source models this lifecycle:

```mermaid
flowchart LR
    A["Created"] -->|"Student funds"| B["Funded"]
    B -->|"First party confirms"| B
    B -->|"Both parties confirm"| C["Pending confirmation"]
    C -->|"Landlord releases"| D["Released"]
    B -->|"Landlord refunds"| E["Refunded"]
    C -->|"Landlord refunds"| E
```

The intended contract rules are:

- The student creates the escrow and authorizes the initial operation.
- The student funds the escrow through the configured token contract.
- The student and landlord each provide their own confirmation.
- Release is restricted to the landlord after both confirmations.
- The refund path returns the escrowed amount to the student under the contract's allowed states.
- Contract authorization and state checks protect the on-chain transitions.

These are the V1 contract's designed rules, not a statement that the application's end-to-end transaction flow is currently enabled.

## Architecture

SureD is organized into three application layers plus the Soroban contract.

```mermaid
flowchart TB
    U["Browser user"]
    FE["React 19 + TypeScript + Vite"]
    API["Node.js + Express API"]
    DB[("MongoDB")]
    G["Google identity platform"]
    VERIFY["Backend transaction verification gate"]
    RPC["Soroban RPC"]
    SC["SureD V1 Soroban contract"]

    U --> FE
    FE -->|"Authenticated REST requests"| API
    API --> DB
    FE -->|"Google ID token"| API
    API -->|"Verify ID token"| G
    FE -.->|"Escrow writes currently disabled"| VERIFY
    VERIFY -.->|"Not enabled until implemented"| RPC
    RPC -.-> SC
```

The backend is intended to verify chain activity independently before treating a submitted transaction as authoritative. That verification and reconciliation path is not complete, so escrow mutation endpoints remain fail-closed.

## V1 Soroban contract

The Rust contract is located in `contracts/suredeposit/`.

| Entry point | Purpose |
|---|---|
| `initialize(student, landlord, amount)` | Creates a uniquely identified escrow record. |
| `get_escrow(escrow_id)` | Reads an escrow record. |
| `deposit(escrow_id, caller)` | Transfers the configured token into the contract. |
| `confirm(escrow_id, caller)` | Records a participant's confirmation. |
| `release(escrow_id, caller)` | Releases funds to the landlord when the contract's state rules permit it. |
| `refund(escrow_id, caller)` | Returns funds to the student under the permitted states. |

The contract uses Soroban authorization and state validation. See the [contract README](contracts/suredeposit/README.md) for its source layout, build instructions, and test scope.

## Security status

Security hardening is an ongoing engineering task. The current baseline includes:

- HS256 JWT validation with issuer/audience checks and short token expiry.
- Database-backed account and role revalidation in authentication middleware.
- Server-side Google ID-token verification.
- Public role allowlisting and restrictions on unverified email accounts.
- Wallet verification provenance checks; client-supplied verification flags are not trusted.
- Participant-scoped escrow and transaction-history reads.
- Request-size limits, explicit CORS allowlisting, security headers, and generic error handling.
- Regression tests and GitHub Actions workflows for backend security checks and frontend quality checks.

### Deliberate fail-closed restrictions

The following controls must remain in place until the underlying functionality is implemented and tested:

1. Escrow write routes return `503 CHAIN_VERIFICATION_REQUIRED` because the backend does not yet independently verify the submitted Soroban transaction and resulting contract state.
2. Frontend live escrow signing remains disabled.
3. Wallet-dependent access remains restricted until a nonce-based signature challenge proves control of the wallet.
4. Email/password registration and password recovery remain unavailable until secure verification and recovery flows exist.

**No production security audit or certification is claimed.** The repository's tests are not a substitute for an independent application and smart-contract security review. Do not use real funds or bypass these restrictions. See [SECURITY.md](SECURITY.md) for the detailed security baseline, limitations, and release requirements.

## Tech stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Authentication | JWT, Google Identity Services |
| Blockchain | Stellar, Soroban, Rust |
| Wallet integration | Freighter and Stellar SDK |
| Quality checks | Node.js tests, ESLint, Vite production build, Soroban contract tests |

## Local development

### Prerequisites

- Node.js 22 (the version used by the repository CI workflows)
- npm
- MongoDB, local or hosted
- Rust and Cargo (only for Soroban contract tests/builds)
- Stellar CLI (only for deliberate contract tooling)

### 1. Clone the repository

```bash
git clone https://github.com/omjoshi-2307/SureD.git
cd SureD
```

The original project repository is [Khushal-93/SureD](https://github.com/Khushal-93/SureD).

### 2. Install dependencies

```bash
cd backend
npm ci

cd ../frontend
npm ci
cd ..
```

### 3. Configure environment files

Create local environment files from the tracked examples.

**Windows PowerShell**
```powershell
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

**macOS / Linux**
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Configure the backend values required for your local setup, including:

- `MONGO_URI` — MongoDB connection string.
- `JWT_SECRET` — a newly generated random secret of at least 32 characters.
- `CORS_ALLOWED_ORIGINS` — exact allowed frontend origins.
- `GOOGLE_CLIENT_ID` — Google OAuth web client ID when using Google sign-in.
- `TRUST_PROXY_HOPS` — leave unset locally; configure only for a known production proxy topology.

Configure frontend `VITE_*` values as needed. These values are embedded in browser assets: **never put secrets, private keys, database credentials, or JWT secrets in frontend environment variables.**

Never commit `.env` files or reuse credentials that may have been exposed in repository history. Rotate any credential that was previously committed.

### 4. Start the backend and frontend

Backend terminal:
```bash
cd backend
npm run dev
```

Frontend terminal:
```bash
cd frontend
npm run dev
```

The backend health endpoint is normally available at `http://localhost:5000/health`; Vite normally serves the frontend at `http://localhost:5173`.

### 5. Run quality checks

Backend:
```bash
cd backend
npm test
```

Frontend:
```bash
cd frontend
npm run lint
npm run build
```

Soroban contract:
```bash
cd contracts/suredeposit
cargo test
```

The CI workflows run backend security checks and frontend lint/build checks. The current workflows do not constitute full API-to-blockchain end-to-end testing.

## Repository structure

```text
SureD/
├── backend/                  # Express API, authentication, models and tests
├── frontend/                 # React + TypeScript + Vite application
├── contracts/
│   └── suredeposit/          # Rust / Soroban V1 contract and unit tests
├── Upcoming/
│   └── README.md             # Proposed SureD V2 product and technical direction
├── docs/                     # Project documentation and assets
├── SECURITY.md               # Security baseline and release blockers
└── README.md
```

## Roadmap

### Security and V1 readiness

- [ ] Implement nonce-based wallet ownership verification.
- [ ] Implement secure email verification and password recovery.
- [ ] Implement independent backend Soroban transaction verification.
- [ ] Reconcile verified chain state with database records safely and idempotently.
- [ ] Add end-to-end tests for authentication, participant isolation, and escrow lifecycle.
- [ ] Complete dedicated contract testing and independent security review.
- [ ] Review credential rotation and historical secret cleanup before deployment.

### SureD V2 — proposed direction

V2 is intended to extend individual escrow into shared rentals:

- Multiple co-tenants in one rental group.
- Individual contribution records and transparent accounting.
- Partial fulfilment and contribution-aware settlement.
- Replacement-first tenant exit with an agreed settlement fallback.
- Explicit approvals and auditable membership changes.

V2 is planning material, not implemented functionality. The data model, authorization rules, settlement accounting, and contract changes must be designed and reviewed before implementation. Follow the [SureD V2 documentation](Upcoming/README.md).

## Screenshots and demo

A verified end-to-end escrow demonstration is not currently available because live escrow operations are disabled. Screenshots or recordings of future working flows should be added here only after they are captured from a tested build and clearly labelled with the features they demonstrate.

## Contributing

Contributions are welcome. Before opening a pull request:

1. Keep changes focused and explain their security impact.
2. Run the relevant backend, frontend, or contract tests.
3. Do not commit secrets, `.env` files, private keys, or real user data.
4. Update documentation when behavior, configuration, or security status changes.
5. Do not bypass the fail-closed restrictions to make a demo appear functional.

Use [GitHub Issues](https://github.com/Khushal-93/SureD/issues) for bugs and feature discussions. For security-sensitive reports, contact the maintainers privately rather than publishing exploit details in an issue.

## License

This project is released under the [MIT License](LICENSE).

## Contributors

SureD is maintained in the original [Khushal-93/SureD](https://github.com/Khushal-93/SureD) repository. Contributions are reflected in the repository's commit history.

- [Khushal Choudhary](https://github.com/Khushal-93) — Project creator and lead developer.
- [Om Joshi](https://github.com/omjoshi-2307) — Full-stack contributor; frontend, documentation, and authentication / escrow / history stabilization.
- [Tushar15769](https://github.com/Tushar15769) — Backend and integration contributor.
- [pushkarshinde007](https://github.com/pushkarshinde007) — Developer experience and project tooling contributor.

---

<div align="center">

**SureD — exploring a more transparent way to manage rental security deposits.**

Built with Stellar · Soroban · Rust · React

</div>
