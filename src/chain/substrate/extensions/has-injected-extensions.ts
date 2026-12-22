/**
 * Whether browser wallet extensions can be discovered at all; a host that gets false
 * must sign some other way. Read through `globalThis`, never naming `window`: that
 * name is `lib.dom`, and this compiles for hosts that have neither the lib nor the
 * object.
 */
export function hasInjectedExtensions(): boolean {
    const host: { injectedWeb3?: unknown } | undefined = Reflect.get(globalThis, 'window');
    return host !== undefined && host.injectedWeb3 !== undefined;
}
