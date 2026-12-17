import type { SubstrateClient } from '../../../../substrate/client';
import { callUnsafeTx, resolveTx } from '../../../../tx';
import type { UnsafeTx } from '../../../../tx';

/** `pallet.call` with `args` by name, as an untyped PAPI transaction. */
export function stakingTx(
    substrate: SubstrateClient,
    pallet: string,
    call: string,
    args: Record<string, unknown>
): UnsafeTx {
    return callUnsafeTx(resolveTx(substrate.unsafe, pallet, call), args);
}
