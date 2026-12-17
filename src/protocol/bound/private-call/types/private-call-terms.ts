import type { PrivateCallStep } from './private-call-step';

/**
 * What a private call does, everything in its request but the minted note's key: the
 * last block it runs in (`deadline`), the gas for all its steps (`gasLimit`, which the
 * spend's fee pays in full), the `steps`, and `minReturn`, the least ORB in planck the
 * call account must hold after them.
 */
export interface PrivateCallTerms {
    deadline: number;
    gasLimit: bigint;
    steps: PrivateCallStep[];
    minReturn: bigint;
}
