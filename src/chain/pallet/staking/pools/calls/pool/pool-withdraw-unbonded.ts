import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../../client/types';
import type { SubstrateClient } from '../../../../../substrate/client';
import type { SubmitOptions } from '../../../../../tx';
import { poolWithdrawUnbondedCallArgs } from '../args';
import { submitPoolsCall } from '../submit-pools-call';

/** Withdraws pool `id`'s unlocked chunks from staking into its unbonding pools. Anyone may call it. */
export function poolWithdrawUnbonded(
    substrate: SubstrateClient,
    id: number,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    const args = poolWithdrawUnbondedCallArgs(id);
    return submitPoolsCall(substrate, 'pool_withdraw_unbonded', args, signer, options);
}
