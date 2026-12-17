/**
 * What a wallet should do about a failure, independent of how it words it.
 * `already-spent`: the vault is behind the chain; resync, then let the user pick again
 * (retrying the same inputs fails identically). `ghost-note`: an input is not in the
 * on-chain tree, unspendable for good; purging it is the only progress. `stale-proof`:
 * proved against a tree that has moved; a rescan and a fresh proof succeed, so it IS
 * worth retrying. `amount` / `asset` / `shape`: the request was malformed or
 * unaffordable; nothing to retry until the user changes it. `proof`: verification
 * failed, not user-correctable (a bug or a statement-version mismatch). `capacity`: the
 * pool cannot accept more commitments. `paused`: the pool takes no spend for now (the
 * BN254 pool's state is being swept); retry later, unchanged. `balance`: a plain balances-pallet failure.
 * `unknown`: a name this SDK does not classify; treat it as terminal and show the raw
 * name, since a wrong reaction is worse than none.
 */
export type PalletErrorKind =
    | 'already-spent'
    | 'ghost-note'
    | 'stale-proof'
    | 'amount'
    | 'asset'
    | 'shape'
    | 'proof'
    | 'capacity'
    | 'paused'
    | 'balance'
    | 'unknown';
