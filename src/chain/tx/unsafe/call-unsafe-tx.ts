import type { UnsafeTx } from './unsafe-tx';

/** A call built from an untyped PAPI tx entry and its arguments. */
export function callUnsafeTx(txEntry: unknown, ...args: unknown[]): UnsafeTx {
    return (txEntry as (...a: unknown[]) => UnsafeTx)(...args);
}
