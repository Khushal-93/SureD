<!-- SureD README: monochrome visual system. Keep implementation claims aligned with SECURITY.md and Upcoming/README.md. -->

<div align="center">

<img src="docs/assets/sured-hero.svg" width="100%" alt="SureD — transparent rental deposit escrow" />

<p>
  <a href="https://github.com/Khushal-93/SureD"><img src="https://img.shields.io/badge/Original%20Repository-Khushal--93%2FSureD-555B63?style=flat-square&logo=github&logoColor=white" alt="Original repository" /></a>
  <a href="https://github.com/omjoshi-2307/SureD/actions/workflows/backend-security.yml"><img src="https://github.com/omjoshi-2307/SureD/actions/workflows/backend-security.yml/badge.svg" alt="Backend CI" /></a>
  <a href="https://github.com/omjoshi-2307/SureD/actions/workflows/frontend-quality.yml"><img src="https://github.com/omjoshi-2307/SureD/actions/workflows/frontend-quality.yml/badge.svg" alt="Frontend CI" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-A3A6AD?style=flat-square" alt="MIT License" /></a>
</p>

**Transparent. Accountable. Programmable.**

*A Stellar and Soroban project exploring a more transparent way to manage rental security deposits.*

[The idea](#-the-idea) · [How it works](#-how-it-works) · [Architecture](#-architecture) · [Technology](#-technology) · [Run locally](#-run-locally) · [Roadmap](#-roadmap)

</div>

---

## The idea

A rental security deposit should be clear to everyone involved. SureD explores a **Soroban smart-contract escrow model on the Stellar network** to represent deposit terms and enforce defined fund-release rules.

The first product model focuses on one tenant and one landlord. The proposed evolution explores shared rentals, where co-tenants contribute separately while retaining a transparent record of their contributions.

SureD is a software project, not legal advice or a replacement for a rental agreement. A smart contract cannot independently assess property condition, determine the legal validity of deductions, or resolve a dispute.

## Product overview

<table>
<tr>
<td width="33%" valign="top">

### 🔐 Rule-governed escrow
A contract-based model for deposit custody and permitted state transitions.

</td>
<td width="33%" valign="top">

### 🤝 Shared confirmations
The V1 lifecycle models tenant and landlord confirmations before settlement.

</td>
<td width="33%" valign="top">

### ⛓️ Verifiable state
Soroban contract logic is designed to record and validate escrow state transitions.

</td>
</tr>
<tr>
<td width="33%" valign="top">

### 👥 Shared-rental vision
The proposed V2 direction introduces co-tenants and individual contribution records.

</td>
<td width="33%" valign="top">

### 📊 Participant views
Separate student and landlord application experiences.

</td>
<td width="33%" valign="top">

### 🧩 Layered architecture
A React application, API, database, and Soroban contract layer.

</td>
</tr>
</table>

## How it works

### V1 — individual rental deposit

The V1 Soroban contract source models an individual tenant–landlord escrow lifecycle:

<img src="docs/assets/escrow-lifecycle.svg" width="100%" alt="SureD V1 escrow lifecycle: create, fund, confirm, release or refund" />

1. **Create** — initialize an escrow record for the tenant and landlord.
2. **Fund** — the tenant funds the escrow through the configured token.
3. **Confirm** — participants record the required confirmations.
4. **Release or refund** — the contract applies its permitted state transitions.

> **Implementation note:** This diagram describes the V1 contract model. Application-level live escrow operations are currently disabled while independent backend Soroban transaction verification is completed. The API fails closed for escrow writes, and frontend live escrow signing is disabled. See [SECURITY.md](SECURITY.md).

### V2 — shared rentals

The proposed V2 direction expands the model beyond one tenant:

- Multiple co-tenants in one rental group.
- Individual contribution records and transparent accounting.
- Partial fulfilment of a shared deposit requirement.
- Replacement-first tenant exit and contribution-aware settlement.
- Explicit approvals and auditable membership changes.

V2 is a **product and technical proposal, not implemented functionality**. Explore the full proposal in [Upcoming/README.md](Upcoming/README.md).

<img src="docs/assets/v1-v2-evolution.svg" width="100%" alt="SureD product evolution from one-to-one V1 escrow to proposed shared V2 escrow" />

## Architecture

<img src="docs/assets/architecture.svg" width="100%" alt="SureD application architecture and pending independent Soroban verification boundary" />

The backend must independently verify the configured Stellar network, transaction success, invoked contract method, signer, arguments, and resulting contract state before accepting escrow mutations. A transaction hash supplied by a browser is not proof that the expected contract call succeeded.

Until that verification path is implemented and tested, escrow write routes remain fail-closed with HTTP 503 `CHAIN_VERIFICATION_REQUIRED`.

## Technology

<img src="docs/assets/technology-stack.svg" width="100%" alt="SureD technology stack: React, TypeScript, Vite, Tailwind, Node, Express, MongoDB, Rust, Soroban and Stellar" />

| Layer | Technologies |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Authentication | JWT, Google Identity Services |
| Blockchain | Stellar, Soroban, Rust |
| Wallet integration | Freighter, Stellar SDK |
| Quality | Node.js tests, ESLint, Vite build, Soroban contract tests |

## Implementation status

| Component | Current state |
|---|---|
| Soroban V1 contract source | Implemented in source; contract unit tests included |
| React tenant and landlord views | Implemented |
| Node.js / Express API | Implemented |
| Google sign-in | Available when configured; ID tokens verified server-side |
| Email/password registration | Disabled pending secure email verification |
| Password recovery | Disabled |
| Wallet ownership verification | Not implemented |
| Wallet-dependent escrow/history access | Unavailable until wallet ownership verification exists |
| Live escrow mutations | Disabled pending independent chain verification |
| SureD V2 | Product and technical proposal only |

The repository includes security controls such as short-lived JWT validation, database-backed account and role checks, participant-scoped reads, explicit CORS allowlisting, request-size limits, security headers, authentication rate limiting, and regression tests. These controls are not an independent security audit or production certification. Review [SECURITY.md](SECURITY.md) for the complete baseline, limitations, and release requirements.

## Run locally

### Prerequisites

- Node.js 22 (used by repository CI workflows)
- npm
- MongoDB, local or hosted
- Rust and Cargo for Soroban contract tests
- Stellar CLI for contract tooling

### 1. Clone the repository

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

Configure the backend values required for your environment:

| Variable | Purpose |
|---|---|
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Random secret of at least 32 characters |
| `CORS_ALLOWED_ORIGINS` | Exact allowed frontend origins |
| `GOOGLE_CLIENT_ID` | Google OAuth web client ID, when using Google sign-in |
| `TRUST_PROXY_HOPS` | Only for a known reverse-proxy topology |

Configure frontend `VITE_*` values as needed. Frontend variables are embedded in browser assets: **never put secrets, private keys, database credentials, or JWT secrets in them.** Do not commit `.env` files. Rotate credentials that may have been exposed in repository history.

### 4. Start the application

Start the backend in one terminal:

```bash
cd backend
npm run dev
```

Start the frontend in another terminal:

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
npm run typecheck
npm run build

# Soroban contract
cd ../contracts/suredeposit
cargo test
```

CI runs backend security checks and frontend lint, TypeScript type-check, and production-build checks. These workflows are not full API-to-blockchain end-to-end tests.

## Repository structure

```text
SureD/
├── backend/                  # Express API, models, authentication and tests
├── frontend/                 # React + TypeScript + Vite application
├── contracts/
│   └── suredeposit/          # Rust / Soroban V1 contract
├── Upcoming/
│   └── README.md             # Proposed SureD V2 direction
├── docs/
│   └── assets/               # Custom monochrome README illustrations (SVG)
├── LICENSE                   # MIT License
├── SECURITY.md               # Security baseline and release requirements
└── README.md
```

## Roadmap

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

Track the proposed V2 evolution in [Upcoming/README.md](Upcoming/README.md).

## Contributing

Contributions are welcome.

1. Keep pull requests focused and explain relevant security impact.
2. Run the relevant backend, frontend, or contract tests.
3. Never commit secrets, private keys, `.env` files, or real user data.
4. Update documentation when behavior or configuration changes.
5. Do not bypass fail-closed controls to make a demo appear functional.

Use [GitHub Issues](https://github.com/omjoshi-2307/SureD/issues) for bugs and feature discussions. Report security-sensitive issues privately to the maintainers.

## License

Released under the [MIT License](LICENSE).

## Community contributors

The gallery below is refreshed from commits authored in this fork since it was created, excluding inherited upstream history. Each contributor's avatar and GitHub username link directly to their profile.

<!-- CONTRIBUTORS:START -->

| Contributor |
|:--|
| <a href="https://github.com/Khushal-93"><img src="https://avatars.githubusercontent.com/u/246247607?v=4&s=64" width="48" height="48" alt="@Khushal-93" /></a> &nbsp; [@Khushal-93](https://github.com/Khushal-93) |
| <a href="https://github.com/omjoshi-2307"><img src="https://avatars.githubusercontent.com/u/230161414?v=4&s=64" width="48" height="48" alt="@omjoshi-2307" /></a> &nbsp; [@omjoshi-2307](https://github.com/omjoshi-2307) |
| <a href="https://github.com/pushkarshinde007"><img src="https://avatars.githubusercontent.com/u/246261528?v=4&s=64" width="48" height="48" alt="@pushkarshinde007" /></a> &nbsp; [@pushkarshinde007](https://github.com/pushkarshinde007) |
| <a href="https://github.com/Tushar15769"><img src="https://avatars.githubusercontent.com/u/233286261?v=4&s=64" width="48" height="48" alt="@Tushar15769" /></a> &nbsp; [@Tushar15769](https://github.com/Tushar15769) |
<!-- CONTRIBUTORS:END -->

## Project authors & original contributors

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

## Star History

<div align="center">

[![Star History Chart](https://api.star-history.com/svg?repos=omjoshi-2307/SureD&type=Date)](https://star-history.com/#omjoshi-2307/SureD&Date)

</div>

## Acknowledgements

<div align="center">

<a href="https://stellar.org/"><img src="https://img.shields.io/badge/Stellar-555B63?style=for-the-badge&logo=stellar&logoColor=white" alt="Stellar"/></a>
<a href="https://soroban.stellar.org/"><img src="https://img.shields.io/badge/Soroban-34383D?style=for-the-badge&logo=stellar&logoColor=white" alt="Soroban"/></a>
<a href="https://www.freighter.app/"><img src="https://img.shields.io/badge/Freighter-737980?style=for-the-badge&logo=bitcoin&logoColor=white" alt="Freighter"/></a>
<a href="https://www.rust-lang.org/"><img src="https://img.shields.io/badge/Rust-555B63?style=for-the-badge&logo=rust&logoColor=white" alt="Rust"/></a>
<a href="https://react.dev/"><img src="https://img.shields.io/badge/React-555B63?style=for-the-badge&logo=react&logoColor=white" alt="React"/></a>
<a href="https://vite.dev/"><img src="https://img.shields.io/badge/Vite-737980?style=for-the-badge&logo=vite&logoColor=white" alt="Vite"/></a>
<a href="https://tailwindcss.com/"><img src="https://img.shields.io/badge/Tailwind_CSS-555B63?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS"/></a>

</div>

Thanks to the Stellar Development Foundation, the Soroban ecosystem, Freighter, the Rust and frontend communities, open-source maintainers, and the hackathon organizers and mentors who helped shape the project.

---

<div align="center">

### SureD

**Made with care · Built on Stellar · Powered by Soroban**

[GitHub Repository](https://github.com/omjoshi-2307/SureD) · [Report an Issue](https://github.com/omjoshi-2307/SureD/issues)

If SureD made you rethink how rental deposits should work, consider giving the repository a ⭐.

© 2026 SureD Contributors · Released under the [MIT License](LICENSE)

</div>
