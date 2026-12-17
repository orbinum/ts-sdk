/**
 * Every `PalletId` the runtime declares, by what it is (`configs/**`,
 * `economy/accounts.rs`). A pallet's own account is `palletAccountId(id)`.
 */
export const ORBINUM_PALLET_IDS = {
    shieldedPool: 'shld/pol',
    ismpTreasury: 'orb/ismp',
    ismpMessaging: 'orb/msgs',
    governance: 'py/trsry',
    eraFeePool: 'orb/feep',
    autoPayout: 'orb/apay',
    eraPruning: 'orb/prun',
    stakingPot: 'orb/stpt',
    nominationPools: 'orb/pool',
    delegatedStaking: 'orb/dlst',
    privateStaking: 'orb/pstk',
} as const;
