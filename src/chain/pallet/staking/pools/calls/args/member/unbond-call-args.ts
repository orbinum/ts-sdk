import { assertAmount, toSs58 } from '../../../../../shared';

/** `unbond`'s arguments: the member and a positive number of points. */
export function unbondCallArgs(member: string, points: bigint) {
    assertAmount(points, 'unbond.points');
    return {
        member_account: toSs58(member, 'unbond.member'),
        unbonding_points: points,
    };
}
