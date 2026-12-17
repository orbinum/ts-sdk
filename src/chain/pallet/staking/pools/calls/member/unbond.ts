import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../../client/types';
import type { SubstrateClient } from '../../../../../substrate/client';
import type { SubmitOptions } from '../../../../../tx';
import { unbondCallArgs } from '../args';
import { submitPoolsCall } from '../submit-pools-call';

/**
 * Starts unbonding `points` of `member` (the signer itself, or a member the pool's state
 * lets the signer unbond). Pending rewards are paid out first.
 */
export function unbond(
    substrate: SubstrateClient,
    member: string,
    points: bigint,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    return submitPoolsCall(substrate, 'unbond', unbondCallArgs(member, points), signer, options);
}
