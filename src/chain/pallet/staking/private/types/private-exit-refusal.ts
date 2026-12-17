/** Why an exit would be refused, before any proof is built (`privateExitRefusal`). */
export type PrivateExitRefusal =
    | 'NoSuchPool'
    | 'NothingToRedeem'
    | 'SharesExceedSupply'
    | 'RemainderBelowMinimum'
    | 'TooManyUnbonding'
    | 'BelowMinimumOutput';
