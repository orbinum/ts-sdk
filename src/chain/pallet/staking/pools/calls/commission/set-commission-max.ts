import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../../client/types';
import type { SubstrateClient } from '../../../../../substrate/client';
import type { SubmitOptions } from '../../../../../tx';
import { setCommissionMaxRefusal } from '../../commission';
import { setCommissionMaxCallArgs } from '../args';
import { checkPoolCall } from '../check-pool-call';
import { submitPoolsCall } from '../submit-pools-call';

/** Sets pool `id`'s max commission. Once set it can only go down: lowering is irreversible. */
export async function setCommissionMax(
    substrate: SubstrateClient,
    id: number,
    max: number,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    const args = setCommissionMaxCallArgs(id, max);
    await checkPoolCall(substrate, 'setCommissionMax', id, signer, (ctx, who) =>
        setCommissionMaxRefusal(ctx, who, max)
    );
    return submitPoolsCall(substrate, 'set_commission_max', args, signer, options);
}
