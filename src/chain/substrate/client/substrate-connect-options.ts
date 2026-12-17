import type { MetadataCache } from '../metadata-cache';

/**
 * How `SubstrateClient.connect` opens its connection: `metadataCache` serves the
 * runtime metadata when the runtime is unchanged and stores it when not;
 * `onSocketReopen` is called each time the socket opens again after the first, since
 * PAPI reconnects on its own after a drop and nothing else reports it (the node may
 * have restarted in between, possibly on another build). `expectedGenesis` refuses a
 * node that serves another chain; without it the client pins the node's own genesis.
 */
export type SubstrateConnectOptions = {
    metadataCache?: MetadataCache | undefined;
    onSocketReopen?: (() => void) | undefined;
    expectedGenesis?: string | undefined;
};
