import { toHex } from '../../../../foundation';

/** Child-trie key of a request commitment: `"RequestCommitments" ++ commitment`. */
export function commitmentKey(commitment: string): string {
    return `${toHex(new TextEncoder().encode('RequestCommitments'))}${commitment.slice(2)}`;
}
