import type { SubstrateClient } from '../../../../../substrate/client';
import { readIsValidator } from './read-is-validator';

/** The `targets` that are not validator candidates (`Staking.Validators`) at the best block. */
export async function readNonCandidates(
    substrate: SubstrateClient,
    targets: string[]
): Promise<string[]> {
    const found = await Promise.all(targets.map((t) => readIsValidator(substrate, t)));
    return targets.filter((_, i) => !found[i]);
}
