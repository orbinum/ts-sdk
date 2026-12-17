import { DIGEST_BYTES } from '../../../foundation/crypto';
import { readAmount, readBytes, readInteger, readStruct, readVariant } from '../fields';
import type { PrivateStakingAction } from './private-staking-action';

/** The action from its decoded form, or null; not checked. */
export function readPrivateStaking(raw: unknown): PrivateStakingAction | null {
    const inner = readVariant(raw);
    if (!inner || (inner.type !== 'Enter' && inner.type !== 'Exit')) return null;
    const body = readStruct(inner.value);
    const poolId = readInteger(body['pool_id']);
    const hidden = readBytes(body['hidden'], DIGEST_BYTES);
    const min = readAmount(body[inner.type === 'Enter' ? 'min_shares' : 'min_value']);
    if (poolId === null || !hidden || min === null) return null;
    return inner.type === 'Enter'
        ? { type: 'Enter', value: { poolId, hidden, minShares: min } }
        : { type: 'Exit', value: { poolId, hidden, minValue: min } };
}
