/**
 * Where a client keeps runtime metadata between connections, keyed by the runtime's
 * code hash (`:code`): connecting then skips downloading it (hundreds of KB) unless
 * the runtime changed. Any store works: IndexedDB in a browser, a file on a server.
 * `get` gives the metadata stored for a code hash, or null; `set` stores it.
 */
export interface MetadataCache {
    get(codeHash: string): Promise<Uint8Array | null>;
    set(codeHash: string, metadata: Uint8Array): void | Promise<void>;
}
