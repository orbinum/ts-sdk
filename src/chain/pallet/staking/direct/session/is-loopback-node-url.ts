/** Whether `url` is a `ws://` or `wss://` URL on this machine (directly or tunnelled), with no credentials. */
const LOOPBACK_HOSTS: readonly string[] = ['localhost', '127.0.0.1', '[::1]'];

export function isLoopbackNodeUrl(url: string): boolean {
    try {
        const { protocol, hostname, username, password } = new URL(url);
        return (
            (protocol === 'ws:' || protocol === 'wss:') &&
            LOOPBACK_HOSTS.includes(hostname) &&
            !username &&
            !password
        );
    } catch {
        return false;
    }
}
