import type { PlanckString } from '../../values';

/** `orbinum_transfer`: a public ORB payment of `value` (more than zero) from the connected substrate account to `to`, an SS58 account or a `0x` EVM address (paid to its mapped account). */
export interface OrbinumTransferParams {
    to: string;
    value: PlanckString;
}
