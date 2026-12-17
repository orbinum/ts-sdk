import { keccak_256 } from '@noble/hashes/sha3.js';
import { concatBytes } from '@noble/hashes/utils.js';
import { eip1559Fields } from './eip1559-fields';
import { EIP1559_TRANSACTION_TYPE } from './eip1559-transaction-type';
import { rlpEncode } from './rlp';
import type { Eip1559Transaction } from './types';

/**
 * The 32 bytes a wallet signs for `tx`: `keccak256(0x02 ‖ rlp(fields))`. Signed with
 * the account's secp256k1 key, it gives the `r`, `s` and `yParity` that
 * `serializeSignedEip1559` appends.
 */
export function eip1559SigningHash(tx: Eip1559Transaction): Uint8Array {
    return keccak_256(
        concatBytes(Uint8Array.of(EIP1559_TRANSACTION_TYPE), rlpEncode(eip1559Fields(tx)))
    );
}
