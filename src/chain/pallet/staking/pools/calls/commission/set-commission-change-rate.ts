import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../../client/types';
import type { SubstrateClient } from '../../../../../substrate/client';
import type { SubmitOptions } from '../../../../../tx';
import { setCommissionChangeRateRefusal } from '../../commission';
import type { CommissionChangeRate } from '../../types';
import { setCommissionChangeRateCallArgs } from '../args';
import { checkPoolCall } from '../check-pool-call';
import { submitPoolsCall } from '../submit-pools-call';

/** Sets how fast pool `id`'s commission may rise. Once set it can only get stricter. */
export async function setCommissionChangeRate(
    substrate: SubstrateClient,
    id: number,
    rate: CommissionChangeRate,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    const args = setCommissionChangeRateCallArgs(id, rate);
    await checkPoolCall(substrate, 'setCommissionChangeRate', id, signer, (ctx, who) =>
        setCommissionChangeRateRefusal(ctx, who, rate)
    );
    return submitPoolsCall(substrate, 'set_commission_change_rate', args, signer, options);
}
