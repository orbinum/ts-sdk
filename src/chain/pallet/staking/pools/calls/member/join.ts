import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../../client/types';
import { ProtocolRefusal } from '../../../../../refusal';
import type { SubstrateClient } from '../../../../../substrate/client';
import type { SubmitOptions } from '../../../../../tx';
import { signerAccount } from '../../../../shared';
import { readIsStaker } from '../../../direct/storage';
import { readMinJoinBond } from '../../storage';
import { joinCallArgs } from '../args';
import { submitPoolsCall } from '../submit-pools-call';

const refuseJoin = async (
    substrate: SubstrateClient,
    amount: bigint,
    signer: SubstrateSigner
): Promise<void> => {
    const who = signerAccount(signer);
    const [min, staker] = await Promise.all([
        readMinJoinBond(substrate),
        who ? readIsStaker(substrate, who) : false,
    ]);
    if (amount < min) {
        throw new ProtocolRefusal(
            'join',
            'BelowMinimumJoin',
            `join.amount: below the ${min} planck minimum`,
            { minimum: min }
        );
    }
    if (staker) {
        throw new ProtocolRefusal(
            'join',
            'StakesDirectly',
            'join: the account stakes directly; leave staking first'
        );
    }
};

/**
 * Joins pool `id` with `amount`; an account is in one pool at most. Refused before
 * signing below `MinJoinBond`, or when the signer stakes directly: the chain keeps the
 * two apart (`Restricted`), after the fee.
 */
export function join(
    substrate: SubstrateClient,
    amount: bigint,
    id: number,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    const args = joinCallArgs(amount, id);
    return refuseJoin(substrate, amount, signer).then(() =>
        submitPoolsCall(substrate, 'join', args, signer, options)
    );
}
