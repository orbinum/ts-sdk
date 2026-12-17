import type { HiddenOwner } from '../fields';

/**
 * A `PrivateStaking` action: enter a pool with an ORB note, or exit it with a share
 * note. Its output (shares, ORB or a refund) is minted to `hidden`.
 */
export type PrivateStakingAction =
    | {
          type: 'Enter';
          value: { poolId: number; hidden: HiddenOwner; minShares: bigint };
      }
    | {
          type: 'Exit';
          value: { poolId: number; hidden: HiddenOwner; minValue: bigint };
      };
