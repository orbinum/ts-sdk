/**
 * Pool-admission rejection codes, as `pallet_shielded_pool::validate_unsigned::codes`
 * defines them. `InvalidAction` (14): a bound spend's action refused by the pallet that
 * runs it (pool closed, a minimum, a full queue). `PoolResetting` (15): the BN254 pool is
 * being swept, no spend is taken. `InsufficientWork` (16): the spend's `work` falls short
 * of `SpendWorkBits`, the leading zero bits the wallet grinds the call for. 2 is retired
 * (a transfer of dummy inputs only, when a dummy published a zero nullifier).
 */
export const POOL_REJECTIONS = {
    1: 'UnknownRoot',
    3: 'InsufficientPoolBalance',
    4: 'AmountOverflow',
    10: 'UnsupportedStatementVersion',
    11: 'InvalidMemo',
    12: 'InvalidProof',
    13: 'InvalidSpend',
    14: 'InvalidAction',
    15: 'PoolResetting',
    16: 'InsufficientWork',
} as const;
