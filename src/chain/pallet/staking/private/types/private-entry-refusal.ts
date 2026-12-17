/**
 * Why an entry would be refused, before any proof is built; `QueueFull` means this era's
 * entries into the pool are full, and it takes entries again next era.
 */
export type PrivateEntryRefusal =
    | 'WrongAsset'
    | 'NotPrivate'
    | 'PoolNotOpen'
    | 'BelowMinimum'
    | 'NoSuchPool'
    | 'PoolSlashed'
    | 'TooManyMembers'
    | 'QueueFull';
