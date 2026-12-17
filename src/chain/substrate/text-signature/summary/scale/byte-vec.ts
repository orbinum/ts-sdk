import { compactBn } from '@polkadot-api/substrate-bindings';
import { compactLength } from './compact-length';

/** A SCALE `Vec<u8>` at the start of `bytes`: its contents, without the length prefix. */
export function byteVec(bytes: Uint8Array): Uint8Array {
    const start = compactLength(bytes);
    return bytes.slice(start, start + Number(compactBn.dec(bytes)));
}
