import { connectInjectedExtension as pjsConnect } from 'polkadot-api/pjs-signer';
import type { InjectedExtension } from 'polkadot-api/pjs-signer';
import { hasInjectedExtensions } from './has-injected-extensions';
import { withTextSigners } from './with-text-signers';

const NO_PAGE =
    'No browser wallet extensions available: this environment has no `window.injectedWeb3`. ' +
    'Check hasInjectedExtensions() first, and use a keypair signer (getSubstrateSigner) off-page.';

/**
 * Connects to one extension by id, its ed25519 and ECDSA accounts given signers the
 * runtime accepts (`withTextSigners`). Throws off-page, unlike the enumerator: the
 * caller named an extension, so silence would misreport "not installed" for "this host
 * cannot reach extensions at all".
 */
export async function connectInjectedExtension(
    name: string,
    origin?: string
): Promise<InjectedExtension> {
    if (!hasInjectedExtensions()) throw new Error(NO_PAGE);
    const extension = await (origin === undefined ? pjsConnect(name) : pjsConnect(name, origin));
    return withTextSigners(extension);
}
