import type { ConnectionStatus } from './connection-status';

/**
 * What a `StatusListener` receives on each transition. `error` is why the connection
 * dropped, only on `disconnected`. `resumed` comes only on `connected` when the status
 * did not change: the socket under the live client reopened (PAPI reconnects on its own
 * after a drop too short for the heartbeat to notice, so this is the one sign of it).
 * The node may have restarted in between, possibly on another build: whatever a host
 * checked about the node on connect, it checks again here.
 */
export type StatusChangeEvent = {
    status: ConnectionStatus;
    error?: string;
    resumed?: true;
};
