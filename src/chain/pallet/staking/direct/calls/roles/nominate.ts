import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../../client/types';
import { ProtocolRefusal } from '../../../../../refusal';
import type { SubstrateClient } from '../../../../../substrate/client';
import type { SubmitOptions } from '../../../../../tx';
import { signerAccount } from '../../../../shared';
import { readBlockedTargets, readNominationTargets, readNonCandidates } from '../../storage';
import { nominateCallArgs } from '../args';
import { submitStakingCall } from '../submit-staking-call';

/**
 * Nominates `targets`, replacing the current list. Refused before signing when a new
 * target is not a validator candidate or blocks new nominations (`BadTarget`, after the
 * fee). A current target is kept whatever it is now, as the chain keeps it.
 */
export async function nominate(
    substrate: SubstrateClient,
    targets: string[],
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    const args = nominateCallArgs(targets);
    const who = signerAccount(signer);
    const none: string[] = [];
    const [missing, blocked, current] = await Promise.all([
        readNonCandidates(substrate, args.targets),
        readBlockedTargets(substrate, args.targets),
        who ? readNominationTargets(substrate, who) : none,
    ]);
    const notValidating = missing.filter((t) => !current.includes(t));
    if (notValidating.length) {
        throw new ProtocolRefusal(
            'nominate',
            'NotValidator',
            `nominate.targets: not a validator: ${notValidating.join(', ')}`,
            { targets: notValidating }
        );
    }
    const refused = blocked.filter((t) => !current.includes(t));
    if (refused.length) {
        throw new ProtocolRefusal(
            'nominate',
            'BlocksNominations',
            `nominate.targets: blocks new nominations: ${refused.join(', ')}`,
            { targets: refused }
        );
    }
    return submitStakingCall(substrate, 'Staking', 'nominate', args, signer, options);
}
