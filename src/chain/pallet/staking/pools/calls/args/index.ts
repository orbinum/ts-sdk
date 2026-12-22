/**
 * The call arguments of nomination pools' extrinsics: commission, members, pools, and
 * roles.
 */
export {
    claimCommissionCallArgs,
    setCommissionCallArgs,
    setCommissionChangeRateCallArgs,
    setCommissionClaimPermissionCallArgs,
    setCommissionMaxCallArgs,
} from './commission';
export {
    bondExtraCallArgs,
    bondExtraOtherCallArgs,
    claimPayoutOtherCallArgs,
    joinCallArgs,
    setClaimPermissionCallArgs,
    unbondCallArgs,
    withdrawUnbondedCallArgs,
} from './member';
export {
    adjustPoolDepositCallArgs,
    applySlashCallArgs,
    chillCallArgs,
    createCallArgs,
    createWithPoolIdCallArgs,
    poolWithdrawUnbondedCallArgs,
} from './pool';
export {
    nominateCallArgs,
    setMetadataCallArgs,
    setStateCallArgs,
    updateRolesCallArgs,
} from './roles';
