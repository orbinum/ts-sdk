import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../../client/types';
import type { SubstrateClient } from '../../../../../substrate/client';
import type { SubmitOptions } from '../../../../../tx';
import type { RewardDestination } from '../../types';
import { bondCallArgs } from '../args';
import { lockable, refuseBelowBondFloor, refuseIfPoolMember } from '../guards';
import { stakingTx } from '../staking-tx';

/**
 * `staking.bond`: locks `value` from the signer's free balance; it becomes the stash.
 * Staking locks at most the free balance left after the fee. Refused before signing
 * when the signer is in a pool (the chain keeps the two apart, `Restricted`), when
 * `value` is below both role minimums (`InsufficientBond`), both after the fee, or when
 * what the chain would lock is: a stash bonded below every role.
 */
export function bond(
    substrate: SubstrateClient,
    value: bigint,
    payee: RewardDestination,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    const tx = stakingTx(substrate, 'Staking', 'bond', bondCallArgs(value, payee));
    return Promise.all([
        refuseIfPoolMember(substrate, signer),
        refuseBelowBondFloor(substrate, value, 0n, 'bond.value'),
        lockable(substrate, value, tx, signer).then((locked) =>
            refuseBelowBondFloor(substrate, locked, 0n, 'bond.value (after the fee)')
        ),
    ]).then(() => substrate.submitSigned(tx, signer, options));
}
