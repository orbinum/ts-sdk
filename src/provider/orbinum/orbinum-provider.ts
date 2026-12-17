import type { Eip1193Provider } from '../eip1193';
import type { OrbinumEventMap, OrbinumEventName } from './events';
import type { OrbinumMethod, OrbinumMethods } from './methods';
import type { OrbinumRequest } from './orbinum-request';

/**
 * `window.orbinum`: Orbinum Wallet's provider. Requests reject with a
 * `ProviderRpcError` shape (`providerRpcErrorOf` reads it): 4001 when the user
 * declines, 4100 before the origin is connected. `ethereum` is the same wallet as an
 * EIP-1193 provider, for viem or ethers, also announced through EIP-6963.
 * `checksSignInDomain` promises that `personal_sign` and `orbinum_signMessage` refuse a
 * sign-in message (EIP-4361, CAIP-122) made for another site: a dapp can tell this wallet
 * from one that signs it for any page.
 */
export interface OrbinumProvider {
    readonly isOrbinum: true;
    readonly checksSignInDomain: true;
    readonly ethereum: Eip1193Provider;
    request<M extends OrbinumMethod>(args: OrbinumRequest<M>): Promise<OrbinumMethods[M]['result']>;
    on<E extends OrbinumEventName>(event: E, listener: (payload: OrbinumEventMap[E]) => void): void;
    removeListener<E extends OrbinumEventName>(
        event: E,
        listener: (payload: OrbinumEventMap[E]) => void
    ): void;
}
