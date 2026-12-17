/**
 * Throws, before anything is signed, when a transaction names another chain than
 * `expected` (any letter case). The node the transaction is built against supplies its
 * genesis hash; pinning it keeps a hostile or misconfigured node from having the
 * person sign, in readable text they will not check byte by byte, a transaction valid
 * on another network. No `expected` checks nothing.
 */
export function assertExpectedGenesis(genesisHash: string, expected: string | undefined): void {
    if (expected === undefined) return;
    if (genesisHash.toLowerCase() !== expected.toLowerCase()) {
        throw new Error(
            `This transaction is for another chain (genesis ${genesisHash}); it was not signed.`
        );
    }
}
