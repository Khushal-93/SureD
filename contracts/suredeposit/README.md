# SureD Soroban Contract

This directory contains the Rust/Soroban smart contract for SureD's V1 rental security-deposit escrow model.

## Repository structure

```text
contracts/suredeposit/
├── Cargo.toml                         # Cargo workspace and shared Soroban SDK version
└── contracts/
    └── suredeposit/
        ├── Cargo.toml                  # Contract crate
        ├── Makefile
        └── src/
            ├── lib.rs                  # Contract entry points and constructor
            ├── escrow.rs               # Escrow state transitions and token transfers
            ├── storage.rs              # Persistent escrow storage and token address
            ├── types.rs                 # Escrow data and status types
            ├── events.rs                # Contract event emission
            ├── errors.rs                # Typed contract errors
            └── test.rs                  # Soroban unit tests
```

## Contract interface

| Function | Purpose | Authorization / rule |
|---|---|---|
| `initialize(student, landlord, amount)` | Creates a unique escrow record in `Created` state. | Student authorization required; amount must be positive; participants must differ. |
| `get_escrow(escrow_id)` | Returns the stored escrow record when present. | Public read. |
| `deposit(escrow_id, caller)` | Transfers the configured token from the student to the contract and changes state to `Funded`. | Student must be the recorded participant and authorize the call; only from `Created`. |
| `confirm(escrow_id, caller)` | Records the student or landlord confirmation and emits an indexed `EscrowConfirmed` event keyed by escrow ID and confirmer. | Either recorded participant must authorize; each may confirm once; both confirmations move state to `PendingConfirmation`. |
| `release(escrow_id, caller)` | Transfers the escrow amount from the contract to the landlord. | Landlord authorization required; only from `PendingConfirmation`. |
| `refund(escrow_id, caller)` | Transfers the escrow amount from the contract back to the student. | Landlord authorization required; only from `Funded` or `PendingConfirmation`. |

The contract's constructor stores the token contract address. The implementation uses the Stellar Asset Contract interface for the configured token; deployment configuration determines which asset is supplied.

## Escrow state model

```text
Created
  └── deposit() ──> Funded
                       ├── confirm() by one party ──> Funded
                       └── confirm() by both parties ──> PendingConfirmation
                                                            ├── release() ──> Released
                                                            └── refund() ──> Refunded

Funded ── refund() ──> Refunded
```

The contract rejects invalid transitions, unauthorized callers, duplicate deposits, duplicate confirmations, and attempts to release before both confirmations.

## Build and test

Run the contract unit tests from this directory:

```bash
cd contracts/suredeposit
cargo test
```

Build the contract WASM (requires the Rust toolchain and Stellar CLI):

```bash
rustup target add wasm32v1-none
stellar contract build
```

The tests use Soroban test utilities and a test Stellar Asset Contract. They cover escrow creation, multiple escrow IDs, token deposits, confirmation, release, refund, and invalid-operation cases.

## Integration and security status

- The contract source and unit tests are present in the repository.
- The backend currently does **not** independently verify submitted Soroban transactions.
- Escrow write API routes return HTTP 503 with `CHAIN_VERIFICATION_REQUIRED`.
- Frontend live escrow signing is disabled until backend verification and chain/database reconciliation are implemented.
- The contract test suite is not a formal audit, fuzzing campaign, live-network end-to-end suite, or production certification.
- SureD V2 multi-tenant contribution, replacement, exit, and settlement behavior is not implemented by this V1 contract.

Do not bypass the API/frontend restrictions or use real funds until the server-side verification flow and full integration tests are complete. See the repository [SECURITY.md](../../SECURITY.md).


## Storage TTL policy

Escrow records and the next-escrow counter use persistent storage. The configured token address uses instance storage. Reads and writes extend the corresponding TTL when fewer than 30 days remain, targeting a 120-day TTL. The next-escrow counter is stored in instance storage so it shares the contract instance's TTL instead of expiring independently. This reduces the chance that frequently accessed records approach expiry.

Soroban TTL is not permanent: an escrow that is not accessed or maintained for the full maximum TTL can still expire. Long-lived deployments must operate a reliable keeper or participant-access process that touches active escrows before expiry, monitor archival/restore requirements, and test the policy against the target network's protocol limits. TTL extension does not replace a production archival and recovery plan.
