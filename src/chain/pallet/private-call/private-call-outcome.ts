/**
 * What a private call's `PrivateCall.Executed` reports. `account` is the call account
 * the steps ran from, lowercase `0x` hex. `success` is false when a step failed or too
 * little came back: nothing the steps did remains. `value` is the ORB minted to the
 * call's key (what came back, or the amount), or left with the account; `commitment`
 * the minted note as lowercase `0x` hex, null when nothing was minted.
 */
export interface PrivateCallOutcome {
    account: string;
    success: boolean;
    gasUsed: bigint;
    value: bigint;
    commitment: string | null;
}
