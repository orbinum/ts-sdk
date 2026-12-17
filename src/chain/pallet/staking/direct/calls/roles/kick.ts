import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../../client/types';
import type { SubstrateClient } from '../../../../../substrate/client';
import type { SubmitOptions } from '../../../../../tx';
import { kickCallArgs } from '../args';
import { refuseLoneTargets } from '../guards';
import { submitStakingCall } from '../submit-staking-call';

/**
 * Removes nominators from the signer's validator (they must nominate again). Refused
 * before signing when one has a single target: the chain's call filter refuses a kick
 * that would leave a nomination empty, after the fee.
 */
export function kick(
    substrate: SubstrateClient,
    nominators: string[],
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    const args = kickCallArgs(nominators);
    return refuseLoneTargets(substrate, nominators).then(() =>
        submitStakingCall(substrate, 'Staking', 'kick', args, signer, options)
    );
}
