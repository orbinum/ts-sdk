/**
 * Connecting to an Orbinum node. Use `OrbinumClient` directly for a script or a test:
 * it connects once and stays connected as long as the process does. Use the provider
 * for anything long-lived (a tab that sleeps, a phone that changes network, a node that
 * restarts): it turns those into a status event instead of a dead client nobody noticed.
 */
export { OrbinumClient } from './orbinum-client';
export { ConnectionSupersededError, OrbinumClientProvider } from './provider';
export type {
    ClientProviderConfig,
    ConnectionStatus,
    StatusChangeEvent,
    StatusListener,
} from './provider';
export { assertSupportedRuntime, MIN_SPEC_VERSION } from './runtime-guard';
export type { OrbinumClientConfig, TxLeaf, TxResult } from './types';
