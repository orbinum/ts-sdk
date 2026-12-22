/**
 * Why an entry would be refused, before any proof is built; `QueueFull` means this era's
 * entries into the pool are full, and it takes entries again next era. `SlashPending`
 * means a deferred slash names the pool: it takes entries again from the era its hold
 * ends (`slashHold`), the one after the slash applies.
 */
export type PrivateEntryRefusal =
    | 'WrongAsset'
    | 'NotPrivate'
    | 'SlashPending'
    | 'PoolNotOpen'
    | 'BelowMinimum'
    | 'NoSuchPool'
    | 'PoolSlashed'
    | 'TooManyMembers'
    | 'QueueFull';
