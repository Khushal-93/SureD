<!--
  SureD — project README
  Keep implementation details aligned with SECURITY.md and Upcoming/README.md.
-->

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0B1020,45:312E81,100:6D28D9&height=220&section=header&text=SureD&fontSize=82&fontColor=FFFFFF&animation=fadeIn&fontAlignY=36&desc=RETHINKING%20RENTAL%20SECURITY%20DEPOSITS&descSize=16&descAlignY=60&descColor=DDD6FE" width="100%" alt="SureD — Rethinking rental security deposits"/>

### Transparent. Accountable. Programmable.

A Stellar and Soroban project exploring a more transparent way to manage rental security deposits.

<p>
  <a href="https://github.com/Khushal-93/SureD"><img src="https://img.shields.io/badge/Original%20Repository-Khushal--93%2FSureD-181717?logo=github" alt="Original repository"/></a>
  <a href="https://github.com/Khushal-93/SureD/actions/workflows/backend-security.yml"><img src="https://github.com/Khushal-93/SureD/actions/workflows/backend-security.yml/badge.svg" alt="Backend CI"/></a>
  <a href="https://github.com/Khushal-93/SureD/actions/workflows/frontend-quality.yml"><img src="https://github.com/Khushal-93/SureD/actions/workflows/frontend-quality.yml/badge.svg" alt="Frontend CI"/></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-16A34A.svg" alt="MIT License"/></a>
</p>

[Explore the project](#-the-idea) · [How it works](#-how-sured-works) · [Technology](#-technology) · [Run locally](#-run-locally) · [Roadmap](#-whats-next)

</div>

---

## 🏠 The idea

A rental security deposit should be clear to both sides. SureD explores using a **Soroban smart contract on the Stellar network** to represent deposit terms and enforce defined fund-release rules.

The V1 model focuses on an individual tenant–landlord agreement. The proposed V2 direction explores shared rentals, where co-tenants can contribute separately while keeping a transparent record of their contributions.

> SureD is a software project, not legal advice or a replacement for a rental agreement. A smart contract cannot independently determine property condition, the legal validity of deductions, or the outcome of a dispute.

## ✨ What SureD brings together

| <div align="center">🔐</div> | <div align="center">🤝</div> | <div align="center">📜</div> |
|---|---|---|
| **Defined escrow rules** | **Two-party confirmation** | **On-chain state** |
| A contract-based model for deposit custody and permitted transitions. | Tenant and landlord confirmations form part of the designed V1 lifecycle. | Soroban contract logic records and validates escrow state transitions. |

| <div align="center">👥</div> | <div align="center">📊</div> | <div align="center">🧩</div> |
|---|---|---|
| **Shared-rental direction** | **Participant-focused views** | **Extensible architecture** |
| Proposed V2 support for co-tenants and individual contributions. | Separate student and landlord application experiences. | React frontend, API, database, and Soroban contract layers. |

## 🔄 How SureD works

### V1 — individual rental deposit

The V1 Soroban contract models the following lifecycle:

```mermaid
flowchart LR
    A["Created"] --> B["Funded"]
    B --> C["Both parties confirm"]
    C --> D["Released to landlord"]
    B --> E["Refunded to tenant"]
    C --> E
```

1. **Create** — an escrow record is initialized for the tenant and landlord.
2. **Fund** — the tenant funds the escrow through the configured token.
3. **Confirm** — each participant records their confirmation.
4. **Release or refund** — the contract applies its permitted state transitions.

The diagram describes the V1 contract model. Application-level live escrow operations are currently disabled while independent backend transaction verification is being completed.

### V2 — shared rentals

The proposed V2 direction expands the model beyond one tenant:

- Multiple co-tenants in a single rental group.
- Individual contribution records and transparent accounting.
- Partial fulfilment of a shared deposit requirement.
- Replacement-first tenant exit and contribution-aware settlement.
- Explicit approvals and auditable membership changes.

V2 is a proposal, not implemented functionality. See [Upcoming/README.md](Upcoming/README.md).

## 🧱 Architecture

```mermaid
flowchart TB
    U["Tenant / Landlord"]
    FE["React 19 · TypeScript · Vite"]
    API["Node.js · Express API"]
    DB[("MongoDB")]
    AUTH["Google Identity Services"]
    GATE["Soroban verification gate"]
    RPC["Stellar / Soroban RPC"]
    CONTRACT["SureD V1 contract · Rust"]

    U --> FE
    FE -->|"REST API"| API
    API --> DB
    FE -->|"ID token"| API
    API -->|"Token verification"| AUTH
    API -.-> GATE
    GATE -.-> RPC
    RPC -.-> CONTRACT
```

The backend is intended to independently verify Soroban transactions and resulting contract state before accepting escrow mutations. Until that verification path is complete, the escrow write routes remain fail-closed.

## 🛠️ Technology

<div align="center">

<img src="https://skillicons.dev/icons?i=react,ts,vite,tailwind,nodejs,express,mongodb,rust,git,github&perline=5" alt="React, TypeScript, Vite, Tailwind CSS, Node.js, Express, MongoDB, Rust, Git and GitHub" />

<p>
  <img src="https://img.shields.io/badge/Stellar-7D00FF?style=for-the-badge&logo=stellar&logoColor=white" alt="Stellar"/>
  <img src="https://img.shields.io/badge/Soroban-111827?style=for-the-badge&logo=stellar&logoColor=white" alt="Soroban"/>
  <img src="https://img.shields.io/badge/Freighter_Wallet-5B4BDB?style=for-the-badge&logo=bitcoin&logoColor=white" alt="Freighter wallet"/>
  <img src="https://img.shields.io/badge/Google_Identity-4285F4?style=for-the-badge&logo=google&logoColor=white" alt="Google Identity"/>
</p>

</div>

| Layer | Stack |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Authentication | JWT, Google Identity Services |
| Blockchain | Stellar, Soroban, Rust |
| Wallet integration | Freighter, Stellar SDK |
| Quality | Node.js tests, ESLint, Vite build, Soroban contract tests |

## 📍 Implementation snapshot

| Component | Current state |
|---|---|
| Soroban V1 contract source | Implemented in source; contract tests included |
| React tenant and landlord views | Implemented |
| Node.js / Express API | Implemented |
| Google sign-in | Available when configured; ID tokens verified server-side |
| Email/password registration | Disabled pending secure email verification |
| Password recovery | Not available yet |
| Wallet ownership verification | Not implemented yet |
| Live escrow mutations | Disabled pending independent chain verification |
| SureD V2 | Product and technical proposal only |

The repository includes security controls such as short-lived JWT validation, database-backed account and role checks, participant-scoped reads, explicit CORS allowlisting, request-size limits, security headers, and regression tests. These controls are not a claim of independent security certification. Review [SECURITY.md](SECURITY.md) for the security baseline, limitations, and release requirements.

## 🚀 Run locally

### Prerequisites

- Node.js 22 (used by the repository CI workflows)
- npm
- MongoDB, local or hosted
- Rust and Cargo for Soroban contract tests
- Stellar CLI for contract tooling

### 1. Clone

```bash
git clone https://github.com/omjoshi-2307/SureD.git
cd SureD
```

The original project repository is [Khushal-93/SureD](https://github.com/Khushal-93/SureD).

### 2. Install dependencies

```bash
cd backend && npm ci
cd ../frontend && npm ci
cd ..
```

### 3. Create environment files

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

Configure the backend values required for your setup:

| Variable | Purpose |
|---|---|
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Random secret of at least 32 characters |
| `CORS_ALLOWED_ORIGINS` | Exact allowed frontend origins |
| `GOOGLE_CLIENT_ID` | Google OAuth web client ID, when using Google sign-in |
| `TRUST_PROXY_HOPS` | Only set for a known proxy topology |

Configure frontend `VITE_*` values as needed. Frontend variables are embedded in browser assets: **never place secrets, private keys, database credentials, or JWT secrets in them.** Do not commit `.env` files. Rotate credentials that may have been exposed in repository history.

### 4. Start the application

Run the backend in one terminal:

```bash
cd backend
npm run dev
```

Run the frontend in another terminal:

```bash
cd frontend
npm run dev
```

| Service | Local address |
|---|---|
| Frontend | http://localhost:5173 |
| Backend health | http://localhost:5000/health |

### 5. Run checks

```bash
# Backend
cd backend
npm test

# Frontend
cd ../frontend
npm run lint
npm run build

# Soroban contract
cd ../contracts/suredeposit
cargo test
```

CI runs backend security checks and frontend lint/build checks. These workflows are not full API-to-blockchain end-to-end tests.

## 🗂️ Repository structure

```text
SureD/
├── backend/                  # Express API, models, authentication and tests
├── frontend/                 # React + TypeScript + Vite application
├── contracts/
│   └── suredeposit/          # Rust / Soroban V1 contract
├── Upcoming/
│   └── README.md             # Proposed SureD V2 direction
├── docs/                     # Project documentation and assets
├── SECURITY.md               # Security baseline and release requirements
└── README.md
```

## 🧭 What's next

### V1 engineering priorities
- [ ] Add nonce-based wallet ownership verification.
- [ ] Implement secure email verification and password recovery.
- [ ] Complete independent backend Soroban transaction verification.
- [ ] Reconcile verified chain state with database records safely and idempotently.
- [ ] Add end-to-end tests for authentication, participant isolation, and escrow lifecycle.
- [ ] Complete dedicated contract testing and independent security review.

### V2 product direction
- [ ] Shared rental groups and co-tenant membership.
- [ ] Individual contribution accounting.
- [ ] Partial fulfilment and contribution-aware settlement.
- [ ] Replacement-first tenant exit.
- [ ] Explicit approvals and auditable membership changes.

Track the V2 proposal in [Upcoming/README.md](Upcoming/README.md).

## 🤝 Contributing

Contributions are welcome.

1. Keep pull requests focused and explain relevant security impact.
2. Run the relevant backend, frontend, or contract tests.
3. Never commit secrets, private keys, `.env` files, or real user data.
4. Update documentation when behavior or configuration changes.
5. Do not bypass fail-closed controls to make a demo appear functional.

Use [GitHub Issues](https://github.com/Khushal-93/SureD/issues) for bugs and feature discussions. Report security-sensitive issues privately to the maintainers.

## 📄 License

Released under the [MIT License](LICENSE).

## ✍️ Authors

The contributors below are identified from the commit history of the original [Khushal-93/SureD](https://github.com/Khushal-93/SureD) repository. Roles summarize the work visible in their commits.

<div align="center">

<table>
  <tr>
    <td align="center" width="25%">
      <a href="https://github.com/Khushal-93"><img src="https://github.com/Khushal-93.png" width="100" height="100" alt="Khushal Choudhary GitHub avatar"/></a><br/>
      <b><a href="https://github.com/Khushal-93">Khushal Choudhary</a></b><br/>
      <sub>Project Creator &amp; Lead Developer</sub><br/><br/>
      <sub>Core product · Soroban contracts · Full-stack development · Deployment</sub>
    </td>
    <td align="center" width="25%">
      <a href="https://github.com/omjoshi-2307"><img src="https://github.com/omjoshi-2307.png" width="100" height="100" alt="Om Joshi GitHub avatar"/></a><br/>
      <b><a href="https://github.com/omjoshi-2307">Om Joshi</a></b><br/>
      <sub>Full-Stack Contributor</sub><br/><br/>
      <sub>Frontend UI · Legal pages · Documentation · Escrow, auth &amp; history stabilization</sub>
    </td>
    <td align="center" width="25%">
      <a href="https://github.com/Tushar15769"><img src="https://github.com/Tushar15769.png" width="100" height="100" alt="Tushar15769 GitHub avatar"/></a><br/>
      <b><a href="https://github.com/Tushar15769">Tushar15769</a></b><br/>
      <sub>Backend &amp; Integration Contributor</sub><br/><br/>
      <sub>Backend foundation · Authentication · Wallet integration · Escrow workflow · History</sub>
    </td>
    <td align="center" width="25%">
      <a href="https://github.com/pushkarshinde007"><img src="https://github.com/pushkarshinde007.png" width="100" height="100" alt="pushkarshinde007 GitHub avatar"/></a><br/>
      <b><a href="https://github.com/pushkarshinde007">pushkarshinde007</a></b><br/>
      <sub>Developer Experience Contributor</sub><br/><br/>
      <sub>Project scripts · Unified development workflow · Favicon</sub>
    </td>
  </tr>
</table>

</div>

## ⭐ Star History

[![Star History Chart](https://api.star-history.com/svg?repos=Khushal-93/SureD&type=Date)](https://star-history.com/#Khushal-93/SureD&Date)

## 🙏 Acknowledgements

<div align="center">

<a href="https://stellar.org/"><img src="https://img.shields.io/badge/Stellar-7D00FF?style=for-the-badge&logo=stellar&logoColor=white" alt="Stellar"/></a>
<a href="https://soroban.stellar.org/"><img src="https://img.shields.io/badge/Soroban-111827?style=for-the-badge&logo=stellar&logoColor=white" alt="Soroban"/></a>
<a href="https://www.freighter.app/"><img src="https://img.shields.io/badge/Freighter-5B4BDB?style=for-the-badge&logo=bitcoin&logoColor=white" alt="Freighter"/></a>
<a href="https://www.rust-lang.org/"><img src="https://img.shields.io/badge/Rust-000000?style=for-the-badge&logo=rust&logoColor=white" alt="Rust"/></a>
<a href="https://react.dev/"><img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React"/></a>
<a href="https://vite.dev/"><img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite"/></a>
<a href="https://tailwindcss.com/"><img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS"/></a>

</div>

Thanks to the Stellar Development Foundation, the Soroban ecosystem, Freighter, the Rust and frontend communities, open-source maintainers, and the hackathon organizers and mentors who helped shape the project.

---

<div align="center">

### SureD

**Made with care · Built on Stellar · Powered by Soroban**

[GitHub Repository](https://github.com/Khushal-93/SureD) · [Report an Issue](https://github.com/Khushal-93/SureD/issues)

If SureD made you rethink how rental deposits should work, consider giving the repository a ⭐.

© 2026 SureD Contributors · Released under the [MIT License](LICENSE)

</div>
