/** An account's native balance, in planck, and its nonce; `frozen` is what locks and freezes hold of `free`: it cannot leave the account. */
export interface AccountBalance {
    free: bigint;
    reserved: bigint;
    frozen: bigint;
    nonce: number;
}
