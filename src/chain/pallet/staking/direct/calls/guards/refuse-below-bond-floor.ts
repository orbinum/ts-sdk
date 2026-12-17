import { ProtocolRefusal } from '../../../../../refusal';
import type { SubstrateClient } from '../../../../../substrate/client';
import { readMinBonds } from '../../storage';

/**
 * Refuses `active + added` below the lower role minimum (`min_chilled_bond`; the
 * deposit is 0), which `bond`, `bond_extra` and `rebond` require; `what` names the
 * field.
 */
export async function refuseBelowBondFloor(
    substrate: SubstrateClient,
    added: bigint,
    active: bigint,
    what: string
): Promise<void> {
    const min = await readMinBonds(substrate);
    const floor = min.nominator < min.validator ? min.nominator : min.validator;
    if (active + added < floor) {
        throw new ProtocolRefusal(
            what.split('.')[0]!,
            'BelowMinimumBond',
            `${what}: below the minimum bond of ${floor} planck`,
            { field: what, minimum: floor }
        );
    }
}
