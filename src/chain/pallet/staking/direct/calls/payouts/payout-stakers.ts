import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../../client/types';
import type { SubstrateClient } from '../../../../../substrate/client';
import type { SubmitOptions } from '../../../../../tx';
import { payoutStakersCallArgs } from '../args';
import { submitStakingCall } from '../submit-staking-call';

/** Pays `validator` and its nominators for `era`. Anyone may call it. */
export function payoutStakers(
    substrate: SubstrateClient,
    validator: string,
    era: number,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    const args = payoutStakersCallArgs(validator, era);
    return submitStakingCall(substrate, 'Staking', 'payout_stakers', args, signer, options);
}
