import { Variant } from '@polkadot-api/substrate-bindings';
import { privateCallRequestCodec } from '../private-call';
import { privateStakingCodec } from '../private-staking';

/**
 * The SCALE codec of the runtime's `BoundAction`. Index 1, the shared-executor call of
 * spec 25, and index 2, the call a secp256k1 key consented to (spec 26), are retired: an
 * old encoding fails to decode instead of meaning something else.
 */
export const boundActionCodec = Variant(
    {
        PrivateStaking: privateStakingCodec,
        PrivateCall: privateCallRequestCodec,
    },
    [0, 3]
);
