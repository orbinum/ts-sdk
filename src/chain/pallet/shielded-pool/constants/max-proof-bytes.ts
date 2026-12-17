/**
 * The largest proof the runtime accepts (`MAX_PROOF_SIZE`, the STARK verifier's
 * `MAX_PROOF_BYTES`): 256 KiB. A proof measures about 200 KB; a larger one is refused
 * unread.
 */
export const MAX_PROOF_BYTES = 256 * 1024;
