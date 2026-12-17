import type { StatusChangeEvent, StatusListener } from './types';

/**
 * Hands `event` to every listener. A throwing listener is swallowed: listeners are host
 * code (a store write, a toast), and one failing must not stop the others from learning
 * the connection dropped.
 */
export function notifyListeners(
    listeners: ReadonlySet<StatusListener>,
    event: StatusChangeEvent
): void {
    listeners.forEach((fn) => {
        try {
            fn(event);
        } catch {
            return;
        }
    });
}
