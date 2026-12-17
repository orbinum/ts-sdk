import type { SubstrateClient } from '../../../../substrate/client';
import { callUnsafeTx, resolveTx } from '../../../../tx';
import type { UnsafeTx } from '../../../../tx';

/** `ShieldedPool.call` with `args` by name, as an untyped PAPI transaction. */
export function poolTx(
    substrate: SubstrateClient,
    call: string,
    args: Record<string, unknown>
): UnsafeTx {
    return callUnsafeTx(resolveTx(substrate.unsafe, 'ShieldedPool', call), args);
}
