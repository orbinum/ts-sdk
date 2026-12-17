import type { SubstrateClient } from '../../../../../substrate/client';
import { assertU32 } from '../../../../shared';
import { poolAccounts } from '../../accounts';

/** The keyless account pool `id` bonds and nominates with. */
export async function readPoolBondedAccount(
    _substrate: SubstrateClient,
    id: number
): Promise<string> {
    assertU32(id, 'pools.poolId');
    return poolAccounts(id).bonded;
}
