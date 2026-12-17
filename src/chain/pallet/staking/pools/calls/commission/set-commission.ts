import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../../client/types';
import type { SubstrateClient } from '../../../../../substrate/client';
import type { SubmitOptions } from '../../../../../tx';
import { setCommissionRefusal } from '../../commission';
import type { NewPoolCommission } from '../../types';
import { setCommissionCallArgs } from '../args';
import { checkPoolCall } from '../check-pool-call';
import { submitPoolsCall } from '../submit-pools-call';

/**
 * Sets pool `id`'s commission to `next.commission` (`Perbill` parts) paid to
 * `next.payee`, or removes it (`null`). Refused before signing when the signer is not
 * the root, the rate is above the pool's or the global max, or the change rate throttles
 * the increase. A zero rate removes the commission.
 */
export async function setCommission(
    substrate: SubstrateClient,
    id: number,
    next: NewPoolCommission | null,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    const args = setCommissionCallArgs(id, next);
    const payee = args.new_commission?.[1] as string | undefined;
    const checked = next && payee !== undefined ? { commission: next.commission, payee } : null;
    await checkPoolCall(substrate, 'setCommission', id, signer, (ctx, who) =>
        setCommissionRefusal(ctx, who, checked)
    );
    return submitPoolsCall(substrate, 'set_commission', args, signer, options);
}
