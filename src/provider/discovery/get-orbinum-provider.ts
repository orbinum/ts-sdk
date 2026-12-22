import type { OrbinumProvider } from '../orbinum';
import { getPageWindow } from '../page';

/**
 * `window.orbinum`, or null when Orbinum Wallet is not on this page (or there is no
 * page). Never throws: "not installed" is an answer, and the dapp chooses what to show.
 * The check reads inside a guard, so a getter another script planted cannot throw out
 * of here. The live object is returned: a script on the page can still redefine it, as
 * it can anything on the page.
 *
 * SAFETY: `candidate` is a non-null object by then, and destructuring it as a
 * `Partial<OrbinumProvider>` only types two properties that may be missing; the reads
 * sit inside the `try`.
 *
 * SAFETY: the object returned as `OrbinumProvider` has `isOrbinum === true` and a
 * `request` function, the marker and the entry point Orbinum Wallet installs together;
 * the rest of the interface is the wallet's to provide.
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
