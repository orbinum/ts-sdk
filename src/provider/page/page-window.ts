import type { PageEventListener } from './page-event-listener';

/**
 * The slice of a browser `window` the provider uses, typed here because this package
 * compiles without `lib.dom` (it also runs in Node, React Native and workers, where
 * neither the types nor the object exist). `orbinum` is where Orbinum Wallet puts its
 * provider.
 */
export interface PageWindow {
    addEventListener(type: string, listener: PageEventListener): void;
    removeEventListener(type: string, listener: PageEventListener): void;
    dispatchEvent(event: unknown): boolean;
    orbinum?: unknown;
}
