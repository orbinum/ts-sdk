import type { ProviderRpcErrorShape } from '../../errors';
import type { ProviderConnectInfo } from './provider-connect-info';
import type { ProviderMessage } from './provider-message';

/**
 * EIP-1193's events and what each listener receives: `chainChanged` the new chain's id
 * in hex; `accountsChanged` the accounts this origin may now use, the selected one
 * first, empty when disconnected. Orbinum Wallet emits `accountsChanged` and
 * `disconnect`; it serves one chain, so `chainChanged` never fires, and it sends no
 * `connect` or `message`. The others stay for libraries written against the standard.
 */
export interface Eip1193EventMap {
    connect: ProviderConnectInfo;
    disconnect: ProviderRpcErrorShape;
    chainChanged: string;
    accountsChanged: string[];
    message: ProviderMessage;
}
