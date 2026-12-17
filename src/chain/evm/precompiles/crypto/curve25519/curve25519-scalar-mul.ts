import { fromHex, toHex } from '../../../../../foundation';
import type { EvmClient } from '../../../client';
import { PRECOMPILE_ADDR } from '../../addresses';

/**
 * A compressed Ristretto point times a 32-byte little-endian scalar, through the
 * precompile (`0x…0403`): a 32-byte compressed point. SECURITY: the scalar leaves this
 * process in the `eth_call`, so never pass a SECRET one (a spending key, a viewing
 * secret): that discloses it to whoever runs the RPC. This is for public curve math;
 * secret-scalar multiplication belongs in the wallet, off-node.
 */
export async function curve25519ScalarMul(
    evm: Pick<EvmClient, 'call'>,
    scalar: Uint8Array,
    point: Uint8Array
): Promise<Uint8Array> {
    if (scalar.length !== 32) throw new Error('curve25519ScalarMul: scalar must be 32 bytes');
    if (point.length !== 32) throw new Error('curve25519ScalarMul: point must be 32 bytes');
    const input = new Uint8Array(64);
    input.set(scalar, 0);
    input.set(point, 32);
    return fromHex(await evm.call(PRECOMPILE_ADDR.CURVE25519_SCALAR_MUL, toHex(input)));
}
