import type { StateMachineId, TimeoutTimestamp } from '../identity';

/**
 * `GetResponseReceived { keys, found, commitment, dest, height, nonce,
 * timeout_timestamp }`: an answer to one of our GETs. `keys - found` were proven ABSENT,
 * a valid answer. `commitment` is the GET's, linking it to the dispatch; `dest` is the
 * chain read; `height` the REMOTE block the read was proven against, the only genuine
 * remote block number this pallet emits (an inbound POST's proof is verified against
 * Hyperbridge's state, so the origin's height never travels). The public relayer does
 * not deliver this to a Substrate chain (Tesseract hands GET responses only to EVM
 * sources), so on Orbinum it fires because something of ours carried the proof back;
 * the chain verifies it either way.
 */
export type GetResponseReceivedEvent = {
    keys: number;
    found: number;
    commitment: string;
    dest: StateMachineId;
    height: bigint;
    nonce: bigint;
    timeoutTimestamp: TimeoutTimestamp;
};
