import { classifyChainError } from './classify-chain-error';

/**
 * Whether a spend was rejected because an input was already spent on chain, by the
 * pallet after submit or by the pre-flight check: either way the vault is behind the
 * chain, and the right reaction is a resync.
 */
export function isAlreadySpentError(rawMessage: string): boolean {
    return classifyChainError(rawMessage) === 'already-spent';
}
