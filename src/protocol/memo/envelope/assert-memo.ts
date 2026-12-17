import { memoFormatOf } from '../format';

/**
 * Throws unless `bytes` is a memo the chain stores: a `TAGGED` (101 bytes) or
 * `HANDSHAKE` (1317 bytes) memo. For the boundaries (extrinsic builders, precompile
 * encoders), so a malformed memo fails here rather than on chain, after a proof.
 */
export function assertMemo(bytes: Uint8Array, context?: string): void {
    if (memoFormatOf(bytes) === null) {
        const ctx = context ? ` (${context})` : '';
        const size = bytes instanceof Uint8Array ? bytes.length : 'no';
        throw new Error(
            `EncryptedMemo: not a TAGGED (101 bytes) or HANDSHAKE (1317 bytes) memo${ctx}, got ${size} bytes`
        );
    }
}
