import type { Eip1193Provider } from '../eip1193';
import { ORBINUM_WALLET_RDNS } from '../eip6963';
import { requestEip6963Providers } from '../eip6963';
import { getOrbinumProvider } from './get-orbinum-provider';

/**
 * Orbinum Wallet's EIP-1193 provider, for viem or ethers, never `window.ethereum`,
 * which another wallet may own. The wallet announces through EIP-6963 the very object
 * it injects as `window.orbinum.ethereum`, and discovery is not authenticated (any
 * script can announce Orbinum's `rdns`), so the injected provider wins whenever it is
 * there and has a `request`; without it, a single claimant is taken and several are
 * refused. Null when the wallet is not on the page.
 *
 * SAFETY: `ethereum` is a non-null object by then, and reading `request` off it as a
 * `Partial<Eip1193Provider>` only types a property that may be missing; the read sits
 * inside the `try`, so a throwing getter reads as no provider.
 *
 * SAFETY: the object returned as `Eip1193Provider` has a `request` function, the one
 * member a caller needs to talk to it; `on` and `removeListener` are not checked, as an
 * EIP-1193 provider is found by its `request`.
 */
const injectedEthereum = (): Eip1193Provider | null => {
    try {
        const ethereum: unknown = getOrbinumProvider()?.ethereum;
        return typeof ethereum === 'object' &&
            ethereum !== null &&
            typeof (ethereum as Partial<Eip1193Provider>).request === 'function'
            ? (ethereum as Eip1193Provider)
            : null;
    } catch {
        return null;
    }
};

export async function getOrbinumEip1193Provider(
    options: { timeoutMs?: number } = {}
): Promise<Eip1193Provider | null> {
    const announced = await requestEip6963Providers(options);
    const claims = announced.filter((detail) => detail.info.rdns === ORBINUM_WALLET_RDNS);
    const injected = injectedEthereum();
    if (injected) return injected;
    return claims.length === 1 ? claims[0]!.provider : null;
}
