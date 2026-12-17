/** The HTTP(S) RPC URL of a WebSocket one (`ws://` to `http://`, `wss://` to `https://`). */
export function wsUrlToHttp(wsUrl: string): string {
    if (wsUrl.startsWith('wss://')) return 'https://' + wsUrl.slice('wss://'.length);
    if (wsUrl.startsWith('ws://')) return 'http://' + wsUrl.slice('ws://'.length);
    return wsUrl;
}
