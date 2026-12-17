import { ProtocolRefusal } from '../../../../../refusal';
import type { SubstrateClient } from '../../../../../substrate/client';
import { readNominationTargets } from '../../storage';

/**
 * Refuses a kick of a nominator with a single target: the chain's call filter refuses a
 * kick that would leave a nomination empty, after the fee.
 */
export async function refuseLoneTargets(
    substrate: SubstrateClient,
    nominators: string[]
): Promise<void> {
    const targets = await Promise.all(nominators.map((n) => readNominationTargets(substrate, n)));
    const alone = nominators.filter((_, i) => targets[i]!.length === 1);
    if (alone.length) {
        throw new ProtocolRefusal(
            'kick',
            'KickLeavesNoTarget',
            `kick.who: their only target would be removed: ${alone.join(', ')}`,
            { nominators: alone }
        );
    }
}
