import { fromHex, toHex } from '../../../../../foundation';
import type { EvmClient } from '../../../client';
import { PRECOMPILE_ADDR } from '../../addresses';

/**
 * The sum of 1 to 10 compressed Ristretto (Curve25519) points, each 32 bytes, through
 * the precompile (`0x…0402`): a 32-byte compressed point, for ZK protocols needing
 * verifiable Pedersen commitments.
 */
export async function curve25519Add(
    evm: Pick<EvmClient, 'call'>,
    points: Uint8Array[]
): Promise<Uint8Array> {
    if (points.length === 0 || points.length > 10) {
        throw new Error(`curve25519Add: expected 1–10 points, got ${points.length}`);
    }
    const input = new Uint8Array(points.length * 32);
    for (let i = 0; i < points.length; i++) {
        const pt = points[i];
        if (!pt || pt.length !== 32) {
            throw new Error(`curve25519Add: point[${i}] must be exactly 32 bytes`);
        }
        input.set(pt, i * 32);
    }
    return fromHex(await evm.call(PRECOMPILE_ADDR.CURVE25519_ADD, toHex(input)));
}
