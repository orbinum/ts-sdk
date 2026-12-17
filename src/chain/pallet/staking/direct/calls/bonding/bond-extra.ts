import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../../client/types';
import type { SubstrateClient } from '../../../../../substrate/client';
import type { SubmitOptions } from '../../../../../tx';
import { bondExtraCallArgs } from '../args';
import { activeOf, lockable, refuseBelowBondFloor } from '../guards';
import { stakingTx } from '../staking-tx';

/**
 * Bonds up to `value` more of the free balance (staking takes at most what the fee
 * leaves). Refused before signing when the bond would still be below both role minimums
 * (`InsufficientBond`, after the fee), e.g. after unbonding everything.
 */
export function bondExtra(
    substrate: SubstrateClient,
    value: bigint,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    const tx = stakingTx(substrate, 'Staking', 'bond_extra', bondExtraCallArgs(value));
    return activeOf(substrate, signer)
        .then(async (active) => {
            if (active === null) return;
            const locked = await lockable(substrate, value, tx, signer);
            await refuseBelowBondFloor(substrate, locked, active, 'bond_extra.max_additional');
        })
        .then(() => substrate.submitSigned(tx, signer, options));
}
