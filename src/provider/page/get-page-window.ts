import type { PageWindow } from './page-window';

/**
 * The page's `window`, or null where there is none: Node, React Native, a worker, an
 * extension's service worker. Read through `globalThis` so the check itself never
 * throws a `ReferenceError`, which is how naming `window` off-page fails.
 *
 * SAFETY: `globalThis` is read as an object whose `window` may be missing and is typed
 * `unknown`, so nothing is assumed about it.
 *
 * SAFETY: `candidate` is a non-null object when it is read as a `Partial<PageWindow>`,
 * whose three methods may each be missing and are checked to be functions.
 *
 * SAFETY: `candidate` is returned as a `PageWindow` once `addEventListener`,
 * `removeEventListener` and `dispatchEvent` are functions, the three methods
 * `PageWindow` requires; `orbinum` is optional and `unknown`.
 */
export function getPageWindow(): PageWindow | null {
    const candidate = (globalThis as { window?: unknown }).window;
    if (typeof candidate !== 'object' || candidate === null) return null;
    const page = candidate as Partial<PageWindow>;
    return typeof page.addEventListener === 'function' &&
        typeof page.removeEventListener === 'function' &&
        typeof page.dispatchEvent === 'function'
        ? (candidate as PageWindow)
        : null;
}
