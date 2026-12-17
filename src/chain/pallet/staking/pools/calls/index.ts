/**
 * The pool calls, each checked before signing: arguments in the shape PAPI's
 * metadata-driven API takes, and the commission, role and profile rules, so a wallet is
 * not asked to sign what the chain would refuse.
 */
export {
    claimCommission,
    setCommission,
    setCommissionChangeRate,
    setCommissionClaimPermission,
    setCommissionMax,
} from './commission';
export {
    bondExtra,
    bondExtraOther,
    claimPayout,
    claimPayoutOther,
    join,
    setClaimPermission,
    unbond,
    withdrawUnbonded,
} from './member';
export {
    adjustPoolDeposit,
    applySlash,
    chill,
    create,
    createWithPoolId,
    poolWithdrawUnbonded,
} from './pool';
export { nominate, setMetadata, setState, updateRoles } from './roles';
