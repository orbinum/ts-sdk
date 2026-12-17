import { classifyChainError } from './classify-chain-error';

/**
 * Whether a spend failed because an input commitment is not in the on-chain tree: a
 * "ghost" note that never landed (or was pruned), surfacing as the merkle-proof RPC
 * finding no leaf. `UnknownMerkleRoot` is deliberately NOT one: a stale root means the
 * note exists and a rescan fixes it, while a ghost note is gone for good; conflating
 * them would purge a live note or retry forever on a dead one.
 */
export function isGhostNoteError(rawMessage: string): boolean {
    return classifyChainError(rawMessage) === 'ghost-note';
}
