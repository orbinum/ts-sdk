import type { GetRequest } from '../types';
import { dynBytes, dynBytesArray, encodeStruct, hexBytes, textBytes, u64Word } from './abi';

/**
 * The ABI encoding of a GET request, in `EvmHost.json`'s `struct GetRequest` order:
 * `source, dest, nonce, from, timeoutTimestamp, keys, height, context`, not the Rust
 * struct's (`timeoutTimestamp` moves up next to `from`, `context` goes last). The state
 * machines are text, every other bytes field `0x` hex, every number a u64; anything
 * else throws rather than hash some other request.
 */
export function encodeGetRequest(g: GetRequest): Uint8Array {
    return encodeStruct([
        { dynamic: true, value: dynBytes(textBytes(g.source)) },
        { dynamic: true, value: dynBytes(textBytes(g.dest)) },
        { dynamic: false, value: u64Word(g.nonce) },
        { dynamic: true, value: dynBytes(hexBytes(g.from)) },
        { dynamic: false, value: u64Word(g.timeoutTimestamp) },
        { dynamic: true, value: dynBytesArray(g.keys) },
        { dynamic: false, value: u64Word(g.height) },
        { dynamic: true, value: dynBytes(hexBytes(g.context)) },
    ]);
}
