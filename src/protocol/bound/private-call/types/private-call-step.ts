/** One EVM call the call account makes: the contract `target` (`0x`, 20 bytes), its calldata `input`, and the ORB `value` sent, in planck. */
export interface PrivateCallStep {
    target: string;
    input: Uint8Array;
    value: bigint;
}
