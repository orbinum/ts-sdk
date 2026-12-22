import type { SubstrateClient } from '../../../substrate/client';
import { assertU32 } from '../calls/validation';
import { shieldedPoolReads } from './shielded-pool-reads';

/**
 * The first leaf inserted under the memo-format rule (`ShieldedPool.TaggedMemosFromLeaf`,
 * an `Option<u32>`), or null when the chain has not recorded one. From it on every memo
 * carries a format byte, so a wallet may skip the trial decryption of TAGGED leaves that are
 * not its own. Null also when the runtime predates the item or the read fails: a wallet
 * then decrypts every leaf, slower and never missing a note. A value that is not a u32
 * throws instead (never coerced, as `Number('7')` or `Number(true)` would): a wrong leaf
 * would make a wallet skip notes it owns.
 */
const decodeOptionU32 = (raw: unknown, item: string): number | null => {
    if (raw === undefined || raw === null) return null;
    const value =
        typeof raw === 'number' ? raw : typeof raw === 'bigint' ? Number(raw) : Number.NaN;
    assertU32(value, item);
    return value;
};

export async function readTaggedMemosFromLeaf(substrate: SubstrateClient): Promise<number | null> {
    let raw: unknown;
    try {
        raw = await shieldedPoolReads(substrate).query.ShieldedPool.TaggedMemosFromLeaf.getValue();
    } catch {
        return null;
    }
    return decodeOptionU32(raw, 'ShieldedPool.TaggedMemosFromLeaf');
}
