import type { OrbinumMethod } from './orbinum-method';
import { ORBINUM_METHODS } from './orbinum-method-names';

/** Whether `method` is one of `window.orbinum`'s. */
const METHODS: readonly string[] = ORBINUM_METHODS;

export function isOrbinumMethod(method: unknown): method is OrbinumMethod {
    return typeof method === 'string' && METHODS.includes(method);
}
