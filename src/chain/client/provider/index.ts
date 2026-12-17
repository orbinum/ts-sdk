/**
 * Keeping a chain connection alive across the things that break one: a tab sleeps and
 * its timers are throttled, a phone changes network, a node restarts mid-proof.
 * `OrbinumClient` alone gives no signal for any of that; the provider turns them into a
 * status a UI can render, with reconnection that backs off instead of hammering a node
 * that is already struggling.
 */
export { ConnectionSupersededError } from './connection-superseded-error';
export { OrbinumClientProvider } from './orbinum-client-provider';
export type {
    ClientProviderConfig,
    ConnectionStatus,
    StatusChangeEvent,
    StatusListener,
} from './types';
