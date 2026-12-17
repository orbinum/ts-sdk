import type { ProviderRpcErrorShape } from '../../errors';
import type { OrbinumAccount, OrbinumPermissions } from '../results';

/**
 * `window.orbinum`'s events and what each listener receives: `accountsChanged` and
 * `permissionsChanged` whenever what the origin may see changes (`accountsChanged` empty
 * once the user disconnects it), `disconnect` when the wallet goes away for good.
 */
export interface OrbinumEventMap {
    disconnect: ProviderRpcErrorShape;
    accountsChanged: OrbinumAccount[];
    permissionsChanged: OrbinumPermissions;
}
