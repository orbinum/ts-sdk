import { blake2b } from '@noble/hashes/blake2.js';
import { addressToAccountIdHex } from '../../../../foundation';
import { fromHex, toHex } from '../../../../foundation/encoding';

/** `twox128("System") ++ twox128("Account")`: the prefix of every `System.Account` key. */
const SYSTEM_ACCOUNT_PREFIX = '0x26aa394eea5630e07c48ae0c9558cef7b99d880ec681799c0cf30e8886371da9';

/**
 * The `System.Account` storage key of `account` (SS58, AccountId32 hex or an EVM address,
 * its mapped account): the prefix, then `Blake2_128Concat` of the 32-byte account id.
 * Throws a `TypeError` on anything that is not an account address.
 */
export function systemAccountKey(account: string): string {
    const hex = addressToAccountIdHex(account);
    if (!hex) throw new TypeError(`balances.systemAccountKey: not an account address: ${account}`);
    const id = fromHex(hex);
    const key = new Uint8Array(32 + 16 + 32);
    key.set(fromHex(SYSTEM_ACCOUNT_PREFIX), 0);
    key.set(blake2b(id, { dkLen: 16 }), 32);
    key.set(id, 48);
    return toHex(key);
}
