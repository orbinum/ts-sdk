import { fromHex } from '../../../../foundation/encoding';
import type { AccountBalance } from '../account-balance';

/** nonce, consumers, providers, sufficients (`u32` each), then free, reserved, frozen, flags (`u128` each). */
const ACCOUNT_INFO_BYTES = 80;
const ACCOUNT_DATA_OFFSET = 16;

function u128At(bytes: Uint8Array, offset: number): bigint {
    let value = 0n;
    for (let i = 15; i >= 0; i--) value = (value << 8n) | BigInt(bytes[offset + i]!);
    return value;
}

/**
 * The balance and nonce a `state_getStorage` answer for `System.Account` holds (a SCALE
 * `AccountInfo`): zeros for `null`, an account the chain has never seen. Throws on any
 * other length, so a malformed answer is never shown as a balance.
 */
export function decodeAccountInfo(raw: string | null): AccountBalance {
    if (raw === null) return { free: 0n, reserved: 0n, frozen: 0n, nonce: 0 };
    const bytes = fromHex(raw);
    if (bytes.length !== ACCOUNT_INFO_BYTES) {
        throw new Error(`balances: System.Account holds ${bytes.length} bytes, not an AccountInfo`);
    }
    return {
        free: u128At(bytes, ACCOUNT_DATA_OFFSET),
        reserved: u128At(bytes, ACCOUNT_DATA_OFFSET + 16),
        frozen: u128At(bytes, ACCOUNT_DATA_OFFSET + 32),
        nonce: new DataView(bytes.buffer, bytes.byteOffset).getUint32(0, true),
    };
}
