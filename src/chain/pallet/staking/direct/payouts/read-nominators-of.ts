import type { SubstrateClient } from '../../../../substrate/client';
import { readBackers, readExposure } from '../storage';
import type { Backer } from '../types';

/** The nominators backing `validator` in `era`, from its exposure pages; none when it was not elected. */
export async function readNominatorsOf(
    substrate: SubstrateClient,
    era: number,
    validator: string
): Promise<Backer[]> {
    const overview = await readExposure(substrate, era, validator);
    return overview ? readBackers(substrate, era, validator, overview.pageCount) : [];
}
