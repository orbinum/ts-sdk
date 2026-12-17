/**
 * Absolute unix SECONDS at which a message expires. `0n` never expires (upstream's
 * explicit `if timeout == 0 { 0 }`, `ismp-2606.1.0/src/dispatcher.rs:132`), NOT
 * "expired in 1970": rendering it as a date claims the message died decades ago.
 */
export type TimeoutTimestamp = bigint;
