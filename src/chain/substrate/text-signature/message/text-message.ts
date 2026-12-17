import { blake2b } from '@noble/hashes/blake2.js';
import { toHex } from '../../../../foundation';
import { utf8 } from './utf8';

/** The transaction text: the chain, the `action:` summary, and the payload's blake2_256. */
export const textMessage = (payload: Uint8Array, genesis: Uint8Array, summary: string) =>
    utf8(
        `Orbinum transaction\nchain: ${toHex(genesis)}\naction: ${summary}\npayload: ${toHex(blake2b(payload, { dkLen: 32 }))}`
    );
