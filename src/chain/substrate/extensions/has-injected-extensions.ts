/**
 * Whether browser wallet extensions can be discovered at all; a host that gets false
 * must sign some other way. Read through `globalThis`, never naming `window`: that
 * name is `lib.dom`, and this compiles for hosts that have neither the lib nor the
 * object.
 */
export function hasInjectedExtensions(): boolean {
    const host = (globalThis as { window?: { injectedWeb3?: unknown } }).window;
    return host !== undefined && host.injectedWeb3 !== undefined;
}
