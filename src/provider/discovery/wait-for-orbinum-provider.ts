import type { OrbinumProvider } from '../orbinum';
import { getPageWindow, timeoutMs } from '../page';
import { getOrbinumProvider } from './get-orbinum-provider';
import { ORBINUM_INITIALIZED_EVENT } from './orbinum-initialized-event';

/**
 * `window.orbinum`, waiting up to `timeoutMs` for the wallet to inject it: a dapp's
 * script can run before the wallet's. Null when it does not appear in time, or there
 * is no page. An initialized event with no provider behind it (any script can
 * dispatch one) does not end the wait. A `timeoutMs` a timer cannot honour throws.
 */
export function waitForOrbinumProvider(
    options: { timeoutMs?: number } = {}
): Promise<OrbinumProvider | null> {
    const wait = timeoutMs(options.timeoutMs, 3000);
    const present = getOrbinumProvider();
    const page = getPageWindow();
    if (present !== null || page === null) return Promise.resolve(present);
    return new Promise((resolve) => {
        const finish = () => {
            clearTimeout(timer);
            page.removeEventListener(ORBINUM_INITIALIZED_EVENT, onInitialized);
            resolve(getOrbinumProvider());
        };
        const onInitialized = () => {
            if (getOrbinumProvider() !== null) finish();
        };
        const timer = setTimeout(finish, wait);
        page.addEventListener(ORBINUM_INITIALIZED_EVENT, onInitialized);
    });
}
