import { DIGEST_BYTES } from '../../../../foundation/crypto';
import { Bytes, Struct, Vector, u128, u32, u64 } from '@polkadot-api/substrate-bindings';

/** The SCALE codec of the runtime's `evm::private_call::Request`, what `BoundAction::PrivateCall` holds. */
export const privateCallRequestCodec = Struct({
    call: Bytes(DIGEST_BYTES),
    deadline: u32,
    gas_limit: u64,
    steps: Vector(Struct({ target: Bytes(20), input: Bytes(), value: u128 })),
    min_return: u128,
    hidden: Bytes(DIGEST_BYTES),
});
