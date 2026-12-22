import type { UnsafeTx } from './unsafe-tx';

/**
 * A call built from an untyped PAPI tx entry and its arguments.
 *
 * SAFETY: `txEntry` comes from `resolveTx`, an entry of polkadot-api's untyped `tx` API,
 * which is always a function taking the call's arguments and returning its transaction.
 */
export function callUnsafeTx(txEntry: unknown, ...args: unknown[]): UnsafeTx {
    return (txEntry as (...a: unknown[]) => UnsafeTx)(...args);
}
