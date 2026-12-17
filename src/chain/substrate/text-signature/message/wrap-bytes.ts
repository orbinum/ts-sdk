import { concatBytes } from '@noble/hashes/utils.js';
import { utf8 } from './utf8';

/** What a Substrate extension's `signRaw` signs for `message` (polkadot-js `u8aWrapBytes`). */
export const wrapBytes = (message: Uint8Array) =>
    concatBytes(utf8('<Bytes>'), message, utf8('</Bytes>'));
