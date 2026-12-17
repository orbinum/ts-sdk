import type { HexString, PlanckString } from '../../values';

/** One EVM call a private call makes, from its call account: the contract, its calldata and the ORB sent with it. */
export interface OrbinumPrivateCallStep {
    target: HexString;
    input: HexString;
    value: PlanckString;
}
