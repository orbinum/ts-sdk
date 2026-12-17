import { createClient, type PolkadotClient } from 'polkadot-api';
import { getWsProvider, WsEvent } from 'polkadot-api/ws';
import { urlOrigin } from '../../../foundation';
import { guardedMetadataCache } from '../metadata-cache';
import type { SubstrateConnectOptions } from './substrate-connect-options';

/**
 * A PAPI client over a WebSocket to `wsUrl`, once the node answers, or a rejection
 * after `timeoutMs` (the client destroyed). PAPI's heartbeat stays on (30 s, well
 * under the idle timeout of intermediaries such as Cloudflare), and the socket may
 * take as long to open as the whole connect is given: PAPI's 5 s default drops a slow
 * handshake to a distant or busy node and starts over, so it would never complete.
 */
export async function connectPapi(
    wsUrl: string,
    timeoutMs: number,
    options: SubstrateConnectOptions = {}
): Promise<PolkadotClient> {
    let opened = false;
    const provider = getWsProvider(wsUrl, {
        heartbeatTimeout: 30_000,
        timeout: timeoutMs,
        onStatusChanged: (status) => {
            if (status.type !== WsEvent.CONNECTED) return;
            if (opened) options.onSocketReopen?.();
            opened = true;
        },
    });
    const papi = createClient(
        provider,
        options.metadataCache ? guardedMetadataCache(options.metadataCache, wsUrl) : {}
    );

    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
        await Promise.race([
            papi._request('system_name', []),
            new Promise<never>((_, reject) => {
                timer = setTimeout(
                    () =>
                        reject(
                            new Error(`Connection timeout (${timeoutMs}ms) to ${urlOrigin(wsUrl)}`)
                        ),
                    timeoutMs
                );
            }),
        ]);
    } catch (err) {
        try {
            papi.destroy();
        } catch {
            throw err;
        }
        throw err;
    } finally {
        clearTimeout(timer);
    }
    return papi;
}
