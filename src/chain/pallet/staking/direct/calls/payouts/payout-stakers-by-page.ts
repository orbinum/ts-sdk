import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../../client/types';
import type { SubstrateClient } from '../../../../../substrate/client';
import type { SubmitOptions } from '../../../../../tx';
import { payoutStakersByPageCallArgs } from '../args';
import { submitStakingCall } from '../submit-staking-call';

/** Pays one page of `validator`'s nominators for `era` (`payoutStakers` pays the next unpaid page). Anyone may call it. */
export function payoutStakersByPage(
    substrate: SubstrateClient,
    validator: string,
    era: number,
    page: number,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    const args = payoutStakersByPageCallArgs(validator, era, page);
    return submitStakingCall(substrate, 'Staking', 'payout_stakers_by_page', args, signer, options);
}
