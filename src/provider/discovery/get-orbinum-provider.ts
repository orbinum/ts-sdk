import type { OrbinumProvider } from '../orbinum';
import { getPageWindow } from '../page';

/**
 * `window.orbinum`, or null when Orbinum Wallet is not on this page (or there is no
 * page). Never throws: "not installed" is an answer, and the dapp chooses what to show.
 * Each property is read once, inside a guard, so a getter another script planted can
 * neither throw out of here nor answer one value to the check and another after it.
 */
export function getOrbinumProvider(): OrbinumProvider | null {
    try {
        const candidate: unknown = getPageWindow()?.orbinum;
        if (typeof candidate !== 'object' || candidate === null) return null;
        const { isOrbinum, request } = candidate as Partial<OrbinumProvider>;
        return isOrbinum === true && typeof request === 'function'
            ? (candidate as OrbinumProvider)
            : null;
    } catch {
        return null;
    }
}
