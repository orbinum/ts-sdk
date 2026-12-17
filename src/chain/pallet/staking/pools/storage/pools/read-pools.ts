import type { SubstrateClient } from '../../../../../substrate/client';
import type { PoolSummary } from '../../types';
import { toPoolSummary } from '../parse';
import { poolsReads } from '../pools-reads';
import type { RawBondedPool } from '../raw';

/** Every pool with its metadata, by id. */
export async function readPools(substrate: SubstrateClient): Promise<PoolSummary[]> {
    const q = poolsReads(substrate).query.NominationPools;
    const best = { at: 'best' } as const;
    const [pools, metadata] = await Promise.all([
        q.BondedPools.getEntries(best),
        q.Metadata.getEntries(best),
    ]);
    const names = new Map(metadata.map((m) => [m.keyArgs[0], m.value]));
    const list = pools
        .filter((p): p is { keyArgs: [number]; value: RawBondedPool } => p.value !== undefined)
        .map((p) =>
            toPoolSummary(p.keyArgs[0], p.value, names.get(p.keyArgs[0]) ?? new Uint8Array())
        );
    list.sort((a, b) => a.id - b.id);
    return list;
}
