<!-- ══════════════════════════════════════════════════════════════════ -->
<!--                     ANIMATED HERO — CAPSULE RENDER                  -->
<!-- ══════════════════════════════════════════════════════════════════ -->

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0F172A,50:4C1D95,100:7C3AED&height=220&section=header&text=SureDeposit&fontSize=72&fontColor=FFFFFF&animation=fadeIn&fontAlignY=38&desc=Trustless%20Rental%20Deposit%20Escrow%20on%20Stellar&descSize=20&descAlignY=58&descColor=C4B5FD" width="100%" alt="SureDeposit"/>

<!-- Animated typing tagline -->

<a href="#">
<img src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=600&size=22&duration=3000&pause=800&color=8B5CF6&center=true&vCenter=true&width=720&lines=Security+deposits%2C+held+by+code+%E2%80%94+not+by+people.;Locked+on-chain.+Released+by+consensus.;Built+on+Stellar.+Powered+by+Soroban.;Five-second+finality.+Sub-cent+fees." alt="Typing animation"/>
</a>

<br/><br/>

*A decentralized escrow platform that locks rental security deposits inside Soroban smart contracts —*
*designed to make rental security-deposit custody, confirmation, and settlement more transparent.*

> [!WARNING]
> **Current repository status (16 December 2026):** the security-hardening baseline is merged into `main`, but the application is not production-ready. Email/password registration and password recovery return HTTP 503 until secure email flows exist. Wallet addresses are not cryptographically verified. Escrow mutation API routes return HTTP 503 (`CHAIN_VERIFICATION_REQUIRED`), and frontend live escrow signing is disabled. Read [SECURITY.md](SECURITY.md) before deployment or live escrow testing.


<br/>

<!-- ── Badge wall ─────────────────────────────────────────────── -->

[![Stars](https://img.shields.io/github/stars/omjoshi-2307/SureD?style=for-the-badge&logo=github&color=8B5CF6&labelColor=0D1117)](https://github.com/omjoshi-2307/SureD/stargazers)
[![Forks](https://img.shields.io/github/forks/Khushal-93/SureD?style=for-the-badge&logo=github&color=6366F1&labelColor=0D1117)](https://github.com/Khushal-93/SureD/network/members)
[![License](https://img.shields.io/badge/License-MIT-22C55E?style=for-the-badge&labelColor=0D1117)](LICENSE)
[![Backend CI](https://github.com/omjoshi-2307/SureD/actions/workflows/backend-security.yml/badge.svg)](https://github.com/omjoshi-2307/SureD/actions/workflows/backend-security.yml) [![Frontend CI](https://github.com/omjoshi-2307/SureD/actions/workflows/frontend-quality.yml/badge.svg)](https://github.com/omjoshi-2307/SureD/actions/workflows/frontend-quality.yml)

[![Rust](https://img.shields.io/badge/Rust-Soroban_SDK_26-DEA584?style=for-the-badge&logo=rust&logoColor=white&labelColor=0D1117)](https://www.rust-lang.org/)
[![Stellar](https://img.shields.io/badge/Stellar-Testnet-7C3AED?style=for-the-badge&logo=stellar&logoColor=white&labelColor=0D1117)](https://stellar.org)
[![Soroban](https://img.shields.io/badge/Soroban-Smart_Contracts-F59E0B?style=for-the-badge&logoColor=white&labelColor=0D1117)](https://soroban.stellar.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white&labelColor=0D1117)](https://www.typescriptlang.org/)

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black&labelColor=0D1117)](https://react.dev)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=0D1117)](https://nodejs.org)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge&logo=mongodb&logoColor=white&labelColor=0D1117)](https://www.mongodb.com)
[![Open Source](https://img.shields.io/badge/Open-Source-EC4899?style=for-the-badge&logo=opensourceinitiative&logoColor=white&labelColor=0D1117)](#contributing)

<br/>

<!-- Product demo GIF -->

<img src="docs/assets/demo.gif" alt="SureDeposit product demo — replace with a screen-recorded walkthrough GIF" width="90%"/>

<br/><br/>

**[Live Demo](#)** &nbsp;·&nbsp; **[Documentation](#table-of-contents)** &nbsp;·&nbsp; **[Report Bug](https://github.com/omjoshi-2307/SureD/issues)** &nbsp;·&nbsp; **[Request Feature](https://github.com/omjoshi-2307/SureD/issues)**

</div>

<!-- Animated gradient divider -->
<img src="https://raw.githubusercontent.com/andreasbm/readme/master/assets/lines/rainbow.png" width="100%" alt=""/>

## Table of Contents

<details open>
<summary><b>Navigation</b></summary>
<br/>

| | | |
|---|---|---|
| [The Story](#the-story) | [Architecture](#architecture) | [Security](#security-model) |
| [Features](#features) | [Smart Contract](#smart-contract) | [Roadmap](#roadmap) |
| [Tech Stack](#tech-stack) | [Installation](#installation) | [Testing](#testing) |
| [Project Structure](#project-structure) | [Screenshots](#screenshots) | [Performance](#performance) |
| [Workflow](#workflow) | [Use Cases](#use-cases) | [Contributing](#contributing) |
| [License](#license) | [Authors](#authors) | [Acknowledgements](#acknowledgements) |

</details>

<img src="https://raw.githubusercontent.com/andreasbm/readme/master/assets/lines/rainbow.png" width="100%" alt=""/>

## The Story

<table>
<tr>
<td width="50%" valign="top">

### The Problem

Every year, millions of tenants — especially students moving to new cities — hand over one to three months of rent as a *security deposit* to a landlord they have never met.

Then the familiar pattern begins:

- Deposits vanish into personal bank accounts
- No receipts, no proof, no paper trail
- Refunds delayed for months — or forever
- Legal recourse costs more than the deposit itself
- Trust is enforced by hope, not by systems

> Roughly **40% of tenants** report disputes over deposit deductions. The most vulnerable — students and first-time renters — lose the most.

</td>
<td width="50%" valign="top">

### The Fix

**SureDeposit removes the middleman entirely.**

The deposit never touches the landlord's pocket. It lives inside a **Soroban smart contract on Stellar** — a neutral, incorruptible vault that follows one rule:

> *Funds move only when the rules written in code say they can.*

- Tenant deposits — funds lock **on-chain**
- Both parties confirm move-in
- Landlord releases — instant, verified payout
- Deal falls through — refund path back to tenant
- Every step — a public, immutable transaction

</td>
</tr>
</table>

### Why Blockchain, Why Stellar, Why Soroban

| Question | Answer |
|---|---|
| **Why blockchain at all?** | Escrow requires a neutral third party. Banks charge for it, lawyers are slow, and "trusted" middlemen are the exact problem. A smart contract is a third party that cannot be bribed, biased, or bankrupted. |
| **Why Stellar?** | Transactions settle in **~5 seconds** for **fractions of a cent**. A deposit platform for students cannot ask users to pay $5 in gas to protect a $300 deposit. Stellar makes micro-escrow economically viable. |
| **Why Soroban?** | Soroban brings **Rust-based smart contracts** to Stellar — memory-safe, formally testable, with a first-class authorization framework (`require_auth`). Financial logic deserves Rust's guarantees. |
| **Why escrow creates trust** | Neither party has to trust the *other* — only open-source code they can read, audit, and verify on a public explorer. Trust is replaced by verification. |

<img src="https://raw.githubusercontent.com/andreasbm/readme/master/assets/lines/rainbow.png" width="100%" alt=""/>

## Features

<div align="center">

| | | |
|:---:|:---:|:---:|
| **Soroban V1 Contract**<br/><sub>Rust contract source with escrow state transitions</sub> | **Two-Party Confirmation**<br/><sub>Student and landlord confirmation logic in the contract</sub> | **Token Transfer Logic**<br/><sub>Contract functions for deposit, release, and refund</sub> |
| **Google Sign-In**<br/><sub>Server-side ID-token verification</sub> | **Role-Aware Accounts**<br/><sub>Student and landlord application roles</sub> | **Security-Hardened API**<br/><sub>JWT validation, request limits, CORS allowlist, and headers</sub> |
| **Participant-Scoped Reads**<br/><sub>Escrow and history access checks in the API</sub> | **Frontend Dashboards**<br/><sub>Student and landlord application views</sub> | **CI Quality Gates**<br/><sub>Backend tests plus frontend lint/build workflows</sub> |
| **Shared Rental V2** <sub>(proposed)</sub><br/><sub>Multiple co-tenants and individual contributions</sub> | **Replacement-First Exit** <sub>(proposed)</sub><br/><sub>Flexible tenant exit and settlement planning</sub> | **Dispute Resolution** <sub>(planned)</sub><br/><sub>Evidence, arbitration, and timeout design</sub> |

</div>

> [!TIP]
> **Intended custody model:** when the escrow workflow is safely enabled, the Soroban contract is intended to hold and move the configured asset according to its state machine. At present, application escrow writes and frontend live signing are deliberately disabled pending server-side transaction verification.

<img src="https://raw.githubusercontent.com/andreasbm/readme/master/assets/lines/rainbow.png" width="100%" alt=""/>

## Architecture

### System Overview

```mermaid
flowchart TB
    subgraph Client["Client Layer"]
        UI["React + Vite + Tailwind<br/>Student & Landlord Dashboards"]
        FW["Freighter Wallet<br/>(Browser Extension)"]
    end

    subgraph Server["API Layer — Node.js / Express"]
        AUTH["Auth Controller<br/>JWT + Google OAuth"]
        ESC["Escrow Controller<br/>Status mirror + ownership checks"]
        HIST["History Controller<br/>Transaction audit trail"]
    end

    subgraph Chain["Stellar Network (Testnet)"]
        RPC["Soroban RPC<br/>soroban-testnet.stellar.org"]
        SC["SureDeposit Contract<br/>(Rust / Soroban)"]
        SAC["Native XLM<br/>Stellar Asset Contract"]
    end

    subgraph Data["Data Layer"]
        DB[("MongoDB<br/>Users · Escrows · History")]
    end

    UI -->|"REST (Axios + JWT)"| AUTH
    UI -->|"REST"| ESC
    UI -->|"REST"| HIST
    UI -->|"Build + Simulate Tx"| RPC
    FW -->|"Sign XDR"| UI
    RPC -->|"Invoke"| SC
    SC -->|"transfer()"| SAC
    AUTH --> DB
    ESC --> DB
    HIST --> DB

    style Chain fill:#1a1333,stroke:#7C3AED,color:#fff
    style Client fill:#0c1a2b,stroke:#61DAFB,color:#fff
    style Server fill:#0f2418,stroke:#22C55E,color:#fff
    style Data fill:#231a0c,stroke:#F59E0B,color:#fff
```

### Transaction Lifecycle

Every on-chain action in SureDeposit follows the same pipeline:

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant F as Frontend
    participant W as Freighter
    participant R as Soroban RPC
    participant C as Contract
    participant B as Backend
    participant D as MongoDB

    U->>F: Click action (Deposit / Confirm / Release)
    F->>R: Build raw transaction
    F->>R: prepareTransaction() — simulate + assemble fees & auth
    R-->>F: Prepared XDR
    F->>W: Request signature
    W-->>U: Approval popup (human checkpoint)
    U-->>W: Approve
    W-->>F: Signed XDR
    F->>R: sendTransaction()
    R->>C: Invoke contract function
    C->>C: require_auth() + state validation
    C-->>R: Updated Escrow
    R-->>F: Transaction hash
    F->>B: Sync status + txHash
    B->>D: Persist mirror record
    D-->>F: Fresh state for dashboard
```

### Escrow Lifecycle

```mermaid
flowchart LR
    A["CREATED<br/><sub>initialize()</sub>"] -->|"Student deposits XLM"| B["FUNDED<br/><sub>deposit()</sub>"]
    B -->|"Both parties confirm"| C["PENDING_CONFIRMATION<br/><sub>confirm() × 2</sub>"]
    C -->|"Landlord releases"| D["RELEASED<br/><sub>release()</sub>"]
    B -->|"Landlord refunds"| E["CANCELLED<br/><sub>refund()</sub>"]
    C -->|"Landlord refunds"| E

    style A fill:#14532d,stroke:#22C55E,color:#fff
    style B fill:#1e3a8a,stroke:#3B82F6,color:#fff
    style C fill:#4c1d95,stroke:#8B5CF6,color:#fff
    style D fill:#713f12,stroke:#F59E0B,color:#fff
    style E fill:#7f1d1d,stroke:#EF4444,color:#fff
```

<img src="https://raw.githubusercontent.com/andreasbm/readme/master/assets/lines/rainbow.png" width="100%" alt=""/>

## Workflow

The complete journey — from a nervous student to a verified, on-chain deposit release:

```mermaid
flowchart TD
    S1["Student registers &<br/>connects Freighter wallet"] --> S2["Creates escrow:<br/>landlord address + deposit amount"]
    S2 --> S3["initialize() on-chain<br/><sub>Escrow #N — CREATED</sub>"]
    S3 --> S4["Student signs deposit()<br/><sub>XLM locked in contract — FUNDED</sub>"]
    S4 --> S5["Landlord sees escrow<br/>in Incoming Escrows"]
    S5 --> S6{"Move-in day:<br/>both confirm?"}
    S6 -->|"Student confirms"| S7["confirm() — flag 1/2"]
    S6 -->|"Landlord confirms"| S7
    S7 --> S8["PENDING_CONFIRMATION<br/><sub>Both flags true</sub>"]
    S8 --> S9["Landlord signs release()<br/><sub>Contract pays landlord — RELEASED</sub>"]
    S6 -->|"Deal falls through"| S10["Landlord signs refund()<br/><sub>Contract repays student — CANCELLED</sub>"]
    S9 --> S11["Anyone verifies the tx<br/>on Stellar Explorer"]
    S10 --> S11

    style S3 fill:#14532d,stroke:#22C55E,color:#fff
    style S4 fill:#1e3a8a,stroke:#3B82F6,color:#fff
    style S8 fill:#4c1d95,stroke:#8B5CF6,color:#fff
    style S9 fill:#713f12,stroke:#F59E0B,color:#fff
    style S10 fill:#7f1d1d,stroke:#EF4444,color:#fff
```

> [!TIP]
> When this workflow is enabled and a transaction has been independently verified, its hash can be checked on [stellar.expert](https://stellar.expert/explorer/testnet). **This workflow is currently disabled in the application** while server-side Soroban verification and chain/database reconciliation are unfinished.

<img src="https://raw.githubusercontent.com/andreasbm/readme/master/assets/lines/rainbow.png" width="100%" alt=""/>

## Smart Contract

The core of SureDeposit is a compact, auditable Soroban contract written in **Rust** — a strict state machine where every transition is guarded by authentication and validation.

### Public Interface

| Function | Caller | Description |
|---|---|---|
| `initialize(student, landlord, amount)` | Student | Creates a new escrow record with a unique auto-incremented ID. Validates `amount > 0` and `student ≠ landlord`. |
| `deposit(escrow_id, caller)` | Student | Transfers the deposit **from the student into the contract's own address**. Only allowed once, only from `Created`. |
| `confirm(escrow_id, caller)` | Both parties | Each party independently confirms move-in. When both flags are set, status advances automatically. |
| `release(escrow_id, caller)` | Landlord | Pays the locked funds **from the contract to the landlord**. Only from `PendingConfirmation`. |
| `refund(escrow_id, caller)` | Landlord | Returns the locked funds **back to the student** if the deal falls through. |
| `get_escrow(escrow_id)` | Anyone | Public read — full escrow state, verifiable by any observer. |

### On-Chain Data Model

```rust
#[contracttype]
pub struct Escrow {
    pub escrow_id: u64,          // Auto-incremented unique ID
    pub student: Address,        // Tenant's Stellar address
    pub landlord: Address,       // Landlord's Stellar address
    pub amount: i128,            // Deposit in stroops (1 XLM = 10^7)
    pub status: EscrowStatus,    // The state machine
    pub student_confirmed: bool, // Move-in confirmation flags
    pub landlord_confirmed: bool,
}
```

### State Machine

```mermaid
stateDiagram-v2
    [*] --> Created : initialize()<br/>student.require_auth()
    Created --> Funded : deposit()<br/>XLM → contract
    Funded --> Funded : confirm()<br/>(one party)
    Funded --> PendingConfirmation : confirm()<br/>(both parties)
    PendingConfirmation --> Released : release()<br/>contract → landlord
    Funded --> Cancelled : refund()<br/>contract → student
    PendingConfirmation --> Cancelled : refund()<br/>contract → student
    Released --> [*]
    Cancelled --> [*]

    note right of Created
        Only the student can fund.
        Deposit allowed exactly once.
    end note

    note right of PendingConfirmation
        Reached ONLY when both
        confirmation flags are true.
    end note
```

<details>
<summary><b>Storage Design</b></summary>

<br/>

| Key | Storage Type | Holds |
|---|---|---|
| `DataKey::Escrow(u64)` | `persistent` | One `Escrow` struct per ID — long-lived financial state |
| `DataKey::NextEscrowId` | `persistent` | Monotonic counter guaranteeing unique IDs |
| `DataKey::Token` | `instance` | Address of the XLM Stellar Asset Contract, set once by the constructor |

The token address is set in `__constructor` at deploy time and **can never be changed afterwards** — eliminating any "swap the token" attack vector.

</details>

<details>
<summary><b>Events</b></summary>

<br/>

| Event | Emitted When | Payload |
|---|---|---|
| `escrow_created` | `initialize()` succeeds | `escrow_id, student, landlord, amount` |
| `escrow_funded` | `deposit()` succeeds | `escrow_id, student` |
| `escrow_released` | `release()` succeeds | `escrow_id, landlord, amount` |

Events make every escrow independently indexable by explorers and off-chain services — no trust in our backend required.

</details>

<details>
<summary><b>Error Codes</b></summary>

<br/>

| Error | Code | Trigger |
|---|---|---|
| `InvalidAmount` | 2 | Deposit amount ≤ 0 |
| `SameAddress` | 3 | Student and landlord are the same wallet |
| `EscrowNotFound` | 4 | Unknown escrow ID |
| `InvalidState` | 5 | Action attempted in wrong lifecycle stage |
| `AlreadyConfirmed` | 6 | Double-confirmation by the same party |
| `AlreadyReleased` | 7 | Release attempted twice |
| `Unauthorized` | 8 | Caller is not a party to this escrow |

</details>

### Security Model

> [!IMPORTANT]
> The Soroban contract uses `require_auth()`, participant checks, and state-transition validation for on-chain calls. The application API adds a separate security boundary:
>
> - JWT authentication uses HS256, issuer/audience claims, a 15-minute expiry, and a fresh database role/account lookup.
> - Public registration is restricted to student/landlord roles; email/password registration is currently unavailable until email verification exists. Verified Google sign-in is supported.
> - A wallet address saved by a user is **unverified** until a server-verified signature challenge is implemented. The client cannot set the verification flag.
> - Escrow write routes fail closed with `503 CHAIN_VERIFICATION_REQUIRED` until the backend independently verifies Soroban transactions and resulting contract state.
> - Frontend live escrow signing is disabled to avoid successful chain transactions that the blocked API cannot safely reconcile.
>
> These controls strengthen the security baseline; they are not a completed security audit or production certification. See [SECURITY.md](SECURITY.md).

<img src="https://raw.githubusercontent.com/andreasbm/readme/master/assets/lines/rainbow.png" width="100%" alt=""/>

## Tech Stack

<div align="center">

<!-- Animated skill icons -->

<a href="#tech-stack">
<img src="https://skillicons.dev/icons?i=rust,react,ts,vite,tailwind,nodejs,express,mongodb,git,vscode&perline=10" alt="Tech stack icons"/>
</a>

<br/><br/>

| Layer | Technology | Why |
|---|---|---|
| **Frontend** | React 19 · TypeScript · Vite · Tailwind CSS 4 · React Router 7 · Lucide Icons | Fast DX, type safety, utility-first premium UI |
| **Backend** | Node.js · Express · JWT · Google OAuth | Lightweight status mirror + role-based auth |
| **Blockchain** | Stellar (Testnet) · Soroban · Rust · soroban-sdk 26 | 5-second finality, sub-cent fees, memory-safe contracts |
| **Wallet** | Freighter API 6.x · `@stellar/stellar-sdk` v15 (frontend); Stellar SDK 16.x (backend) | Non-custodial signing, XDR build / simulate / submit |
| **Database** | MongoDB · Mongoose | Off-chain index for dashboards and history |
| **Testing** | `cargo test` · Soroban testutils · test snapshots | Deterministic contract-level verification |
| **Deployment** | Stellar CLI · Vite build · Express server | One-command contract deploys |

</div>

<details>
<summary><b>Key Libraries</b></summary>

<br/>

```
Frontend                          Backend                     Contracts
─────────────────────             ─────────────────           ──────────────────
@stellar/stellar-sdk   v15        express                     soroban-sdk    26
@stellar/freighter-api            mongoose                    (testutils for dev)
react-router-dom       v7         jsonwebtoken
tailwindcss            v4         google-auth-library
lucide-react                      cors · dotenv
axios
```

</details>

<img src="https://raw.githubusercontent.com/andreasbm/readme/master/assets/lines/rainbow.png" width="100%" alt=""/>

## Project Structure

```
SureD/
│
├── contracts/                          #  ON-CHAIN LAYER
│   └── suredeposit/
│       ├── Cargo.toml                  #  Workspace config (soroban-sdk 26)
│       └── contracts/suredeposit/
│           ├── Makefile
│           └── src/
│               ├── lib.rs              #  Contract entry points & constructor
│               ├── escrow.rs           #  Core logic: initialize / deposit / confirm / release / refund
│               ├── storage.rs          #  Persistent storage keys & helpers
│               ├── types.rs            #  Escrow struct + EscrowStatus enum
│               ├── events.rs           #  On-chain event emission
│               ├── errors.rs           #  Typed contract errors
│               └── test.rs             #  Unit tests (mock auths + test tokens)
│
├── backend/                            #  API LAYER (Node / Express)
│   ├── server.js                       #  App bootstrap + CORS + routes
│   ├── config/db.js                    #  MongoDB connection
│   ├── controllers/
│   │   ├── authController.js           #  Register / Login / Google Sign-In
│   │   ├── escrowController.js         #  Escrow CRUD + fund/confirm/release/cancel mirrors
│   │   ├── historyController.js        #  Transaction audit trail
│   │   └── userController.js           #  Profiles & wallet linking
│   ├── middleware/
│   │   ├── authMiddleware.js           #  JWT verification
│   │   └── roleMiddleware.js           #  student / landlord / admin gates
│   ├── models/                         #  Mongoose schemas: User · Escrow · TransactionHistory
│   ├── routes/                         #  REST route definitions
│   └── services/syncService.js         #  Chain ↔ DB reconciliation
│
├── frontend/                           #  CLIENT LAYER (React / Vite / TS)
│   ├── src/
│   │   ├── App.tsx                     #  Router: landing + role-protected dashboards
│   │   ├── api/axios.ts                #  Authenticated API client
│   │   ├── services/
│   │   │   ├── sorobanService.ts       #  Build → simulate → sign → submit pipeline
│   │   │   ├── walletService.ts        #  Freighter connection
│   │   │   ├── escrowService.ts        #  Backend escrow API
│   │   │   ├── authService.ts          #  Session management
│   │   │   └── historyService.ts       #  Transaction history API
│   │   ├── components/
│   │   │   ├── dashboard/
│   │   │   │   ├── student/            #  CreateEscrow · MyDeposits · EscrowDetails
│   │   │   │   ├── landlord/           #  IncomingEscrows · LandlordEscrowDetails
│   │   │   │   └── shared/             #  Profile · Settings · Transaction history
│   │   │   └── ui/                     #  Landing page: Hero · HowItWorks · Plans · Auth
│   │   ├── routes/ProtectedRoute.tsx   #  Role-based route guard
│   │   └── hooks/useAuth.ts            #  Auth state hook
│   └── vite.config.ts
│
└── package.json                        #  Monorepo scripts (dev:frontend / dev:backend)
```

> [!NOTE]
> **Three layers, one rule:** the frontend talks to the chain *directly* for anything involving money (via Freighter + Soroban RPC). The backend never signs, never holds keys, and never touches funds — it only mirrors state for fast dashboards.

<img src="https://raw.githubusercontent.com/andreasbm/readme/master/assets/lines/rainbow.png" width="100%" alt=""/>

## Installation

### Prerequisites

| Tool | Version / requirement |
|---|---|
| Node.js | 22 (matches the repository CI workflows) |
| npm | Version bundled with Node.js; use the committed lockfiles |
| MongoDB | Local instance or MongoDB Atlas connection |
| Rust + Cargo | Required only to build and test the Soroban contract |
| Stellar CLI | Required only for deliberate testnet contract operations |
| Freighter | Optional wallet extension; live escrow signing is currently disabled in the frontend |

### 1 — Clone and install

```bash
git clone https://github.com/omjoshi-2307/SureD.git
cd SureD

cd backend
npm ci
cd ../frontend
npm ci
cd ..
```

### 2 — Configure local environment

Copy the example files and fill in local values:

```bash
# Windows PowerShell
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env

# macOS / Linux
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

At minimum, configure the backend values:

- `MONGO_URI`: reachable MongoDB connection string.
- `JWT_SECRET`: a new random secret with at least 32 characters.
- `CORS_ALLOWED_ORIGINS`: in production, the exact frontend origin(s), comma-separated. Local development origins are added automatically when `NODE_ENV` is not `production`.
- `GOOGLE_CLIENT_ID`: required to use Google sign-in.
- `TRUST_PROXY_HOPS`: leave unset locally; in production set only the exact trusted proxy hop count when behind a known reverse proxy.

Frontend values are public at build time. Set `VITE_API_URL` to the backend API base URL (the local example uses `http://127.0.0.1:5000/api`). Configure `VITE_GOOGLE_CLIENT_ID`, `VITE_CONTRACT_ID`, `VITE_SOROBAN_RPC`, and `VITE_NETWORK_PASSPHRASE` only for the corresponding integrations. **Never put secrets in `VITE_*` variables.**

Do not copy production credentials into local files, commit `.env` files, or reuse credentials that were previously exposed in repository history.

### 3 — Run the application locally

Start the backend in one terminal:

```bash
cd backend
npm run dev
```

Start the frontend in a second terminal:

```bash
cd frontend
npm run dev
```

The backend waits for MongoDB before listening. Its health endpoint is `http://localhost:5000/health`; the Vite development server normally uses `http://localhost:5173`.

### 4 — Run checks

```bash
# Backend security tests
cd backend
npm test

# Frontend lint and production build
cd ../frontend
npm run lint
npm run build

# Soroban contract unit tests (requires Rust toolchain)
cd ../contracts/suredeposit
cargo test
```

GitHub Actions also runs the backend security checks and frontend quality checks for the configured pull-request and main-branch paths.

### Important feature limitations

A successful local build does not mean the complete escrow workflow is enabled. Email/password registration and password recovery are intentionally unavailable; wallet ownership verification is not implemented; escrow write API routes fail closed; and frontend live escrow signing is disabled. Do not bypass these restrictions or use real funds. The backend Soroban verification and end-to-end reconciliation work must be implemented and tested before escrow writes can be restored.

For security requirements and deployment blockers, see [SECURITY.md](SECURITY.md). For the product's proposed V2 direction, see [Upcoming/README.md](Upcoming/README.md).

<img src="https://raw.githubusercontent.com/andreasbm/readme/master/assets/lines/rainbow.png" width="100%" alt=""/>

## Screenshots

<div align="center">

<!-- Replace the GIF placeholders below with real screen recordings for maximum impact -->

<img src="docs/assets/flow-create-escrow.gif" alt="Animated walkthrough — creating an escrow" width="90%"/>

<sub>Creating and funding an escrow — end to end</sub>

<br/><br/>

| Landing Page | Student Dashboard |
|:---:|:---:|
| <img src="docs/assets/screenshot-landing.png" alt="Landing Page" width="100%"/> | <img src="docs/assets/screenshot-student-dashboard.png" alt="Student Dashboard" width="100%"/> |

| Wallet Connect | Create Escrow |
|:---:|:---:|
| <img src="docs/assets/screenshot-wallet-connect.png" alt="Freighter Wallet Connect" width="100%"/> | <img src="docs/assets/screenshot-create-escrow.png" alt="Create Escrow Flow" width="100%"/> |

| Deposit Signing | Move-In Confirmation |
|:---:|:---:|
| <img src="docs/assets/screenshot-deposit.png" alt="Deposit Transaction" width="100%"/> | <img src="docs/assets/screenshot-confirmation.png" alt="Dual Confirmation" width="100%"/> |

| Deposit Release | On-Chain Verification |
|:---:|:---:|
| <img src="docs/assets/screenshot-release.png" alt="Release Deposit" width="100%"/> | <img src="docs/assets/screenshot-explorer.png" alt="Stellar Explorer Verification" width="100%"/> |

<br/>

<img src="docs/assets/mobile-demo.gif" alt="Mobile UI animated demo" width="260"/>

<sub>Fully responsive — the entire escrow lifecycle works from a phone.</sub>

</div>

<img src="https://raw.githubusercontent.com/andreasbm/readme/master/assets/lines/rainbow.png" width="100%" alt=""/>

## Security

<table>
<tr>
<td width="50%" valign="top">

### On-Chain Guarantees

- **Wallet signatures** — every mutating call requires `require_auth()`; the Stellar protocol itself verifies the cryptographic signature before the contract even runs.
- **Role authorization** — `deposit` only from the recorded student, `release`/`refund` only from the recorded landlord. Checked per-escrow, not globally.
- **State-machine enforcement** — no funding twice, no releasing twice, no release before dual confirmation. `InvalidState` blocks every shortcut.
- **Immutable custody** — funds sit at `env.current_contract_address()`. No admin key, no owner backdoor, no upgrade switch to drain them.
- **Replay protection** — Stellar sequence numbers make every signed transaction single-use; a captured XDR is worthless the moment it is submitted.
- **Fixed token binding** — the XLM token address is set once in the constructor and can never be re-pointed.

</td>
<td width="50%" valign="top">

### Off-Chain Guarantees

- **JWT authentication** — every API request carries a signed token; sessions are isolated per user.
- **Google OAuth** — optional single sign-on with server-side token verification.
- **Role middleware** — student / landlord / admin gates on every route.
- **Ownership checks** — the backend re-verifies that the requester's wallet is actually a party to the escrow before mirroring any state change.
- **On-chain verification** — the database is a convenience cache; the contract state is authoritative and can be re-read by anyone at any time via public RPC.
- **Zero custody** — the backend has no private keys. Even a full server compromise cannot move a single stroop.

</td>
</tr>
</table>

> [!IMPORTANT]
> **Threat model in one sentence:** compromise the frontend, compromise the backend, compromise the database — and the funds *still* cannot move, because only the student's and landlord's own wallet signatures satisfy the contract.

<img src="https://raw.githubusercontent.com/andreasbm/readme/master/assets/lines/rainbow.png" width="100%" alt=""/>

## Roadmap

The repository contains a working codebase and contract implementation, but the application security hardening has intentionally disabled operations that cannot yet be verified end to end.

### Implemented in the repository

- [x] Soroban V1 contract entry points for initialize, get, deposit, confirm, release, and refund.
- [x] Contract-level authorization and escrow state checks.
- [x] Soroban unit tests covering creation, multiple escrows, deposit, confirmation, release, refund, and invalid operations.
- [x] React 19 / TypeScript frontend and Node.js / Express backend.
- [x] Google ID-token verification and short-lived JWT authentication.
- [x] Participant-scoped escrow and transaction-history read authorization.
- [x] Backend security hardening, request limits, CORS allowlisting, security headers, and generic error handling.
- [x] Backend security-test CI and frontend lint/build CI.

### Intentionally disabled pending implementation

- [ ] Email/password registration — requires email verification delivery, hashed one-time tokens, expiry, resend throttling, and confirmation tests.
- [ ] Password recovery — requires secure delivery and one-time reset tokens.
- [ ] Wallet-dependent access — requires nonce-based wallet signature verification and replay protection.
- [ ] Escrow create/fund/confirm/release/cancel/refund API writes — require independent backend Soroban transaction and resulting-state verification.
- [ ] Frontend live escrow signing — remains disabled until the API and chain can be reconciled safely.

### Remaining engineering and release work

- [ ] Complete API integration and end-to-end tests for authentication, wallet verification, participant isolation, and escrow transitions.
- [ ] Add dedicated smart-contract security testing and independent review.
- [ ] Rotate credentials that were previously present in tracked environment files.
- [ ] Coordinate Git history cleanup to remove historical secret values.
- [ ] Configure production environment variables and deployment trust boundaries.
- [ ] Complete a security review before considering any mainnet release.
- [ ] Design and implement the proposed multi-tenant V2 model only after its approval, accounting, contract, and exit rules are specified.

V2 shared escrow, per-tenant contributions, replacement-first tenant exits, and flexible settlement are product direction documented in [Upcoming/README.md](Upcoming/README.md), not claims about currently shipped functionality.

<img src="https://raw.githubusercontent.com/andreasbm/readme/master/assets/lines/rainbow.png" width="100%" alt=""/>

## Testing

Run the checks from the relevant project directory:

```bash
# Backend security tests
cd backend
npm ci
npm test

# Frontend lint and production build
cd ../frontend
npm ci
npm run lint
npm run build

# Soroban contract unit tests
cd ../contracts/suredeposit
cargo test
```

The contract tests use Soroban test utilities and a test Stellar Asset Contract. They exercise contract-level behavior; they are not a substitute for live-network integration tests or an independent contract audit.

GitHub Actions currently provides:
- **Backend Security Checks:** dependency installation, JavaScript syntax checks, and backend tests.
- **Frontend Quality Checks:** dependency installation, ESLint, and a production Vite build.

The CI workflows do not currently run the Rust contract suite or full API-to-blockchain end-to-end tests. Those remain release-readiness work. A passing CI run is not a security certification.

<img src="https://raw.githubusercontent.com/andreasbm/readme/master/assets/lines/rainbow.png" width="100%" alt=""/>

## Performance

<div align="center">

### Why Stellar Is the Right Chain for Deposits

| Metric | Stellar | Typical L1 | Why It Matters Here |
|---|:---:|:---:|---|
| **Finality** | ~5 seconds | 1–15 minutes | A tenant standing at the door gets confirmation immediately |
| **Tx Fee** | ~0.00001 XLM (< $0.01) | $0.50 – $50 | Fees cannot eat into a student's deposit |
| **Consensus** | Stellar Consensus Protocol | PoW / PoS | Energy-efficient, no mining, deterministic finality |
| **Contract Safety** | Rust + Soroban host | Solidity / EVM | Memory safety + first-class auth framework |
| **Throughput** | 1000s TPS capacity | Varies | Scales to entire rental markets, not just demos |

</div>

> *A $300 student deposit protected for less than a cent, settled before the landlord finishes shaking your hand. That is why Stellar.*

<img src="https://raw.githubusercontent.com/andreasbm/readme/master/assets/lines/rainbow.png" width="100%" alt=""/>

## Use Cases

<div align="center">

| Who | How SureDeposit Helps |
|---|---|
| **Students** | Move to a new city without fearing the deposit will vanish — funds are provably locked, provably refundable |
| **Landlords** | Verified proof of funds before handing over keys; zero handling of other people's money; on-chain reputation |
| **Property Managers** | Manage dozens of escrows from one dashboard with a complete audit trail per unit |
| **Rental Companies** | Replace deposit-holding bank accounts, compliance overhead, and manual refunds with programmable escrow |
| **Hostels & PGs** | High-turnover, small-deposit environments where fee-heavy escrow was never viable — until sub-cent transactions |
| **Universities** | Offer students an official, neutral deposit rail for accommodation partners |
| **Cross-Border Renters** | International students pay deposits without wire fees, currency friction, or trusting a stranger overseas |

</div>

<img src="https://raw.githubusercontent.com/andreasbm/readme/master/assets/lines/rainbow.png" width="100%" alt=""/>

## Contributing

Contributions are welcome — from typo fixes to new contract features, every PR makes rental markets fairer.

### Quick Start

```bash
# 1. Fork the repository
# 2. Clone your fork
git clone https://github.com/<your-username>/suredeposit.git

# 3. Create a feature branch
git checkout -b feat/amazing-feature

# 4. Make your changes + run tests
cargo test            # contracts
npm run dev           # frontend / backend smoke test

# 5. Commit using Conventional Commits
git commit -m "feat(contract): add auto-release deadline"

# 6. Push & open a Pull Request
```

### Standards

<details>
<summary><b>Commit Convention</b></summary>

<br/>

We follow [Conventional Commits](https://www.conventionalcommits.org/):

| Prefix | Use For |
|---|---|
| `feat:` | New features |
| `fix:` | Bug fixes |
| `docs:` | Documentation only |
| `refactor:` | Code change with no behavior change |
| `test:` | Adding or fixing tests |
| `chore:` | Tooling, deps, CI |

Scopes: `contract`, `frontend`, `backend`, `docs` — e.g. `feat(contract): ...`

</details>

<details>
<summary><b>Pull Request Guidelines</b></summary>

<br/>

- One focused change per PR
- `cargo test` passes for any contract change
- No `.env` files, secrets, or private keys — ever
- Screenshots / GIFs for UI changes
- Contract changes must include updated tests **and** a note on state-machine impact
- Describe *why*, not just *what*

</details>

<details>
<summary><b>Reporting Issues</b></summary>

<br/>

**Bug reports** — include: steps to reproduce, expected vs. actual behavior, network (testnet / local), browser + Freighter version, and the transaction hash if on-chain.

**Feature requests** — include: the problem it solves, who benefits (student / landlord / both), and whether it touches the contract state machine.

**Security issues** — please **do not** open a public issue. Email the maintainers directly.

</details>

<img src="https://raw.githubusercontent.com/andreasbm/readme/master/assets/lines/rainbow.png" width="100%" alt=""/>

## License

<div align="center">

Released under the **MIT License**.

```
MIT License

Copyright (c) 2026 SureDeposit Contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software...
```

See [LICENSE](LICENSE) for the full text.

**Free to use. Free to fork. Free to build a fairer rental market.**

</div>

<img src="https://raw.githubusercontent.com/andreasbm/readme/master/assets/lines/rainbow.png" width="100%" alt=""/>

## Authors

The contributors below are identified from the commit history of the original `Khushal-93/SureD:main` branch. Roles summarize the work visible in their commits.

<div align="center">

<table>
<tr>
<td align="center" width="250">
<a href="https://github.com/Khushal-93">
<img src="https://github.com/Khushal-93.png" width="100" alt="Khushal Choudhary"/>
</a>
<br/>
<b><a href="https://github.com/Khushal-93">Khushal Choudhary</a></b>
<br/>
<sub>Project Creator & Lead Developer</sub>
<br/>
<sub>Core Product · Soroban Smart Contracts · Full-Stack Development · Deployment</sub>
</td>
<td align="center" width="250">
<a href="https://github.com/omjoshi-2307">
<img src="https://github.com/omjoshi-2307.png" width="100" alt="Om Joshi"/>
</a>
<br/>
<b><a href="https://github.com/omjoshi-2307">Om Joshi</a></b>
<br/>
<sub>Full-Stack Contributor</sub>
<br/>
<sub>Frontend UI · Legal Pages · Documentation · Escrow, Auth & History Stabilization</sub>
</td>
</tr>
<tr>
<td align="center" width="250">
<a href="https://github.com/Tushar15769">
<img src="https://github.com/Tushar15769.png" width="100" alt="Tushar15769"/>
</a>
<br/>
<b><a href="https://github.com/Tushar15769">Tushar15769</a></b>
<br/>
<sub>Backend & Integration Contributor</sub>
<br/>
<sub>Backend Foundation · Authentication · Wallet Integration · Escrow Workflow · Transaction History</sub>
</td>
<td align="center" width="250">
<a href="https://github.com/pushkarshinde007">
<img src="https://github.com/pushkarshinde007.png" width="100" alt="pushkarshinde007"/>
</a>
<br/>
<b><a href="https://github.com/pushkarshinde007">pushkarshinde007</a></b>
<br/>
<sub>Developer Experience Contributor</sub>
<br/>
<sub>Project Scripts · Unified Development Workflow · Favicon</sub>
</td>
</tr>
</table>

<br/>

<!-- Star history for this repository -->

<a href="https://star-history.com/#omjoshi-2307/SureD&Date">
<img src="https://api.star-history.com/svg?repos=omjoshi-2307/SureD&type=Date&theme=dark" alt="Star History Chart" width="600"/>
</a>

</div>

## Acknowledgements

<div align="center">

*Standing on the shoulders of giants.*

<table>
<tr>
<td align="center" width="50%">

**[Stellar Development Foundation](https://stellar.org)**

for a blockchain that makes financial fairness affordable

</td>
<td align="center" width="50%">

**[Soroban](https://soroban.stellar.org)**

for bringing Rust-grade safety to smart contracts

</td>
</tr>
<tr>
<td align="center" width="50%">

**[Freighter](https://www.freighter.app/)**

for frictionless, non-custodial signing

</td>
<td align="center" width="50%">

**[The Rust Community](https://www.rust-lang.org/community)**

for a language where financial bugs go to die

</td>
</tr>
<tr>
<td align="center" width="50%">

**[React](https://react.dev)** · **[Vite](https://vitejs.dev)** · **[Tailwind CSS](https://tailwindcss.com)**

for making beautiful UIs fast to build

</td>
<td align="center" width="50%">

**The Open Source Community**

for every library, answer, and example that made this possible

</td>
</tr>
<tr>
<td colspan="2" align="center">

**Hackathon organizers & mentors**

for the deadline that turned an idea into a product

</td>
</tr>
</table>

</div>
<!-- ══════════════════════════════════════════════════════════════════ -->
<!--                              FOOTER                                 -->
<!-- ══════════════════════════════════════════════════════════════════ -->

<div align="center">

<br/>

### SureDeposit

**Made with care · Built on Stellar · Powered by Soroban**

<br/>

[![GitHub](https://img.shields.io/badge/GitHub-Repository-0D1117?style=for-the-badge&logo=github)](https://github.com/omjoshi-2307/SureD)
[![Website](https://img.shields.io/badge/Website-Coming_Soon-7C3AED?style=for-the-badge&logo=googlechrome&logoColor=white)](#)
[![Twitter](https://img.shields.io/badge/Twitter-Follow-1DA1F2?style=for-the-badge&logo=x&logoColor=white)](#)
[![Discord](https://img.shields.io/badge/Discord-Join-5865F2?style=for-the-badge&logo=discord&logoColor=white)](#)

<br/>

**If SureDeposit made you rethink how deposits should work — star the repo.**

<br/>

<sub>© 2026 SureDeposit Contributors · Released under the MIT License</sub>

<!-- Animated wave footer -->

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:7C3AED,50:4C1D95,100:0F172A&height=140&section=footer" width="100%" alt=""/>

</div>
