import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import { ProtocolRefusal } from '../../../../../refusal';
import type { SubstrateClient } from '../../../../../substrate/client';
import { signerAccount } from '../../../../shared';
import { readMinBonds, readStakingAccount } from '../../storage';

/**
 * Refuses an unbond of `value` that would leave a nominator or validator bonded below
 * its role's minimum: unbond everything (it stops staking), or chill first.
 */
export async function refuseUnbondBelowRole(
    substrate: SubstrateClient,
    value: bigint,
    signer: SubstrateSigner
): Promise<void> {
    const who = signerAccount(signer);
    if (!who) return;
    const [account, min] = await Promise.all([
        readStakingAccount(substrate, who),
        readMinBonds(substrate),
    ]);
    const active = account.ledger?.active;
    if (active === undefined || value >= active) return;
    const left = active - value;
    const role = account.nominations
        ? { name: 'nominator', min: min.nominator }
        : account.validatorPrefs
          ? { name: 'validator', min: min.validator }
          : null;
    if (role && left < role.min) {
        throw new ProtocolRefusal(
            'unbond',
            'RemainderBelowRoleMinimum',
            `unbond.value: would leave ${left} planck bonded, below the ${role.name} ` +
                `minimum of ${role.min}; unbond everything (it stops staking) or chill first`,
            { left, role: role.name as 'nominator' | 'validator', minimum: role.min }
        );
    }
}
