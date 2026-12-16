use soroban_sdk::{contracttype, Address, Env};

use crate::types::Escrow;

// Soroban ledger sequence is approximately 17,280 ledgers per day.
// Refresh entries when fewer than 30 days remain, extending them to 120 days.
// A caller/keeper must touch long-lived escrows before the maximum TTL expires.
const LEDGERS_IN_DAY: u32 = 17_280;
const TTL_THRESHOLD: u32 = 30 * LEDGERS_IN_DAY;
const TTL_EXTEND_TO: u32 = 120 * LEDGERS_IN_DAY;

#[contracttype]
#[derive(Clone)]
pub enum DataKey {
    Escrow(u64),
    NextEscrowId,
    Token,
}

fn extend_persistent_ttl(env: &Env, key: &DataKey) {
    env.storage()
        .persistent()
        .extend_ttl(key, TTL_THRESHOLD, TTL_EXTEND_TO);
}

fn extend_instance_ttl(env: &Env) {
    env.storage()
        .instance()
        .extend_ttl(TTL_THRESHOLD, TTL_EXTEND_TO);
}

pub fn save_escrow(env: &Env, escrow_id: u64, escrow: &Escrow) {
    let key = DataKey::Escrow(escrow_id);
    env.storage().persistent().set(&key, escrow);
    extend_persistent_ttl(env, &key);
}

pub fn get_escrow(env: &Env, escrow_id: u64) -> Option<Escrow> {
    let key = DataKey::Escrow(escrow_id);
    let escrow = env.storage().persistent().get(&key);
    if escrow.is_some() {
        extend_persistent_ttl(env, &key);
        extend_instance_ttl(env);
        // Keep the shared ID counter alive while any escrow is being accessed.
        let _ = get_next_escrow_id(env);
    }
    escrow
}

pub fn get_next_escrow_id(env: &Env) -> u64 {
    // Keep the sequence counter in instance storage so it shares the contract
    // instance TTL and cannot expire independently of active contract state.
    let key = DataKey::NextEscrowId;
    env.storage().instance().get(&key).unwrap_or(1)
}

pub fn increment_next_escrow_id(env: &Env) -> u64 {
    let current = get_next_escrow_id(env);
    let next = current + 1;
    let key = DataKey::NextEscrowId;
    env.storage().instance().set(&key, &next);
    extend_instance_ttl(env);
    current
}

pub fn set_token(env: &Env, token: &Address) {
    env.storage().instance().set(&DataKey::Token, token);
    extend_instance_ttl(env);
}

pub fn get_token(env: &Env) -> Address {
    let token = env.storage().instance().get(&DataKey::Token);
    if token.is_some() {
        extend_instance_ttl(env);
    }
    token.unwrap()
}
