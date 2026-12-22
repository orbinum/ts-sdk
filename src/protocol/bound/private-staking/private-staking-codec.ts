import { DIGEST_BYTES } from '../../../foundation/crypto';
import { Bytes, Struct, Variant, u128, u32 } from '@polkadot-api/substrate-bindings';

/** The SCALE codec of the runtime's `staking::private::Action`. */
const hidden = Bytes(DIGEST_BYTES);

export const privateStakingCodec = Variant({
    Enter: Struct({ pool_id: u32, hidden, min_shares: u128 }),
    Exit: Struct({ pool_id: u32, hidden, min_value: u128 }),
});
