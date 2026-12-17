import type { PostRequest } from '../types';
import { dynBytes, encodeStruct, hexBytes, textBytes, u64Word } from './abi';

/**
 * The ABI encoding of a POST request, in the shape `ismp_queryRequests` returns:
 * `source`/`dest` are the display strings the protocol hashes, `from`, `to` and `body`
 * `0x` hex, `nonce` and `timeoutTimestamp` u64; anything else throws rather than hash
 * some other request.
 */
export function encodePostRequest(p: PostRequest): Uint8Array {
    return encodeStruct([
        { dynamic: true, value: dynBytes(textBytes(p.source)) },
        { dynamic: true, value: dynBytes(textBytes(p.dest)) },
        { dynamic: false, value: u64Word(p.nonce) },
        { dynamic: true, value: dynBytes(hexBytes(p.from)) },
        { dynamic: true, value: dynBytes(hexBytes(p.to)) },
        { dynamic: false, value: u64Word(p.timeoutTimestamp) },
        { dynamic: true, value: dynBytes(hexBytes(p.body)) },
    ]);
}
