import { parsePoolMetadata } from '../../metadata';
import type { PoolSummary } from '../../types';
import type { RawBondedPool } from '../raw';
import { toPoolCommission } from './to-pool-commission';

const utf8 = (bytes: Uint8Array): string => new TextDecoder().decode(bytes);

/** A stored pool and its metadata as a `PoolSummary`; metadata that is not UTF-8 reads with U+FFFD rather than failing. */
export function toPoolSummary(id: number, raw: RawBondedPool, metadata: Uint8Array): PoolSummary {
    return {
        id,
        state: raw.state.type,
        points: BigInt(raw.points),
        memberCount: raw.member_counter,
        roles: {
            depositor: raw.roles.depositor,
            root: raw.roles.root ?? null,
            nominator: raw.roles.nominator ?? null,
            bouncer: raw.roles.bouncer ?? null,
        },
        commission: toPoolCommission(raw.commission),
        metadata: utf8(metadata),
        ...parsePoolMetadata(utf8(metadata)),
    };
}
