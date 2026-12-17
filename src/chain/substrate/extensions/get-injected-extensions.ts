import { getInjectedExtensions as pjsGetExtensions } from 'polkadot-api/pjs-signer';
import { hasInjectedExtensions } from './has-injected-extensions';

/**
 * Installed extension ids, or an empty list where none can exist: off-page, "which
 * extensions are present" has an honest answer, "none", and a picker wants a list.
 */
export function getInjectedExtensions(): string[] {
    if (!hasInjectedExtensions()) return [];
    return pjsGetExtensions();
}
