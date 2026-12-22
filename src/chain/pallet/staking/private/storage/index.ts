/** `PrivateStaking` storage and constants, read through PAPI's UnsafeApi at the best block. */
export {
    readActiveEra,
    readEntryQueueFull,
    readMaxEntryWait,
    readMinPrivateEntry,
    readPoolSweeping,
    readPrivatePool,
    readPrivatePoolOfAsset,
    readPrivatePools,
    readSlashHold,
} from './pool';
export {
    readExitUnbondingEras,
    readMaxPointsToBalance,
    readPrivateExitState,
    readPrivateQuote,
} from './quote';
