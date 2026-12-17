import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../../client/types';
import { ProtocolRefusal } from '../../../../../refusal';
import type { SubstrateClient } from '../../../../../substrate/client';
import type { SubmitOptions } from '../../../../../tx';
import {
    readBlockedTargets,
    readNominationTargets,
    readNonCandidates,
} from '../../../direct/storage';
import { readPoolBondedAccount } from '../../storage';
import { nominateCallArgs } from '../args';
import { submitPoolsCall } from '../submit-pools-call';

/**
 * Nominates `validators` for pool `id` (root or nominator), replacing the current list.
 * Refused before signing, as `staking.nominate`, when a new target is not a validator
 * candidate or blocks new nominations (`BadTarget`, after the fee); the pool's current
 * targets are kept whatever they are now.
 */
export async function nominate(
    substrate: SubstrateClient,
    id: number,
    validators: string[],
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    const args = nominateCallArgs(id, validators);
    const current = await readPoolBondedAccount(substrate, id).then((bonded) =>
        readNominationTargets(substrate, bonded)
    );
    const [missing, blocked] = await Promise.all([
        readNonCandidates(substrate, args.validators),
        readBlockedTargets(substrate, args.validators),
    ]);
    const notValidating = missing.filter((v) => !current.includes(v));
    if (notValidating.length) {
        throw new ProtocolRefusal(
            'nominate',
            'NotValidator',
            `nominate.validators: not a validator: ${notValidating.join(', ')}`,
            { targets: notValidating }
        );
    }
    const refused = blocked.filter((v) => !current.includes(v));
    if (refused.length) {
        throw new ProtocolRefusal(
            'nominate',
            'BlocksNominations',
            `nominate.validators: blocks new nominations: ${refused.join(', ')}`,
            { targets: refused }
        );
    }
    return submitPoolsCall(substrate, 'nominate', args, signer, options);
}
