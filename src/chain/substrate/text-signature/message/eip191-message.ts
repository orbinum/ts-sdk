import { concatBytes } from '@noble/hashes/utils.js';
import { utf8 } from './utf8';

/** What an EVM wallet's `personal_sign` hashes (EIP-191): prefix, decimal byte length, message. */
export const eip191Message = (message: Uint8Array) =>
    concatBytes(utf8(`\x19Ethereum Signed Message:\n${message.length}`), message);
