/** An EVM address lowercased with its `0x`. Reformats anything given; `parseEvmAddress` validates. */
export function normalizeEvmAddress(addr: string): string {
    const hex = addr.startsWith('0x') ? addr.slice(2) : addr;
    return '0x' + hex.toLowerCase();
}
