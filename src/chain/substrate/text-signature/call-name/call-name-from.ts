import { decAnyMetadata, unifyMetadata } from '@polkadot-api/substrate-bindings';
import type { CallMetadata } from './call-metadata';
import type { CallName } from './call-name';
import { callNameIn } from './call-name-in';

/**
 * `callNameIn` over raw metadata (`0x` hex, as `payload.context.metadata` carries it).
 * The last decoded metadata is kept: decoding is the expensive part, and one runtime
 * signs many transactions.
 */
let cached: { raw: string; metadata: CallMetadata } | undefined;

export function callNameFrom(rawMetadata: string, call: Uint8Array): CallName | null {
    if (cached?.raw !== rawMetadata) {
        cached = {
            raw: rawMetadata,
            metadata: unifyMetadata(decAnyMetadata(rawMetadata)),
        };
    }
    return callNameIn(cached.metadata, call);
}
