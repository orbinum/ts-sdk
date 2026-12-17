/**
 * Browser wallet extensions, for hosts that have a page to inject into.
 * `polkadot-api/pjs-signer` reads a bare `window.injectedWeb3`, a `ReferenceError`
 * everywhere else this SDK runs (React Native, Node, a Worker, an extension's own
 * service worker); these turn that into a checkable condition, so a host can branch to
 * its own signing path. Connecting touches no key: the extension holds it.
 */
export { connectInjectedExtension } from './connect-injected-extension';
export { getInjectedExtensions } from './get-injected-extensions';
export { hasInjectedExtensions } from './has-injected-extensions';
