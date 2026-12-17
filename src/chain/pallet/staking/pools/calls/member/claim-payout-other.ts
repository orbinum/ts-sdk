import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../../client/types';
import type { SubstrateClient } from '../../../../../substrate/client';
import type { SubmitOptions } from '../../../../../tx';
import { claimPayoutOtherCallArgs } from '../args';
import { submitPoolsCall } from '../submit-pools-call';

/** Pays `member`'s pending rewards to it; `member` must allow it (`PermissionlessWithdraw`). */
export function claimPayoutOther(
    substrate: SubstrateClient,
    member: string,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    return submitPoolsCall(
        substrate,
        'claim_payout_other',
        claimPayoutOtherCallArgs(member),
        signer,
        options
    );
}
