import { accountIdHexToSs58 } from '../../../../foundation';
import { ORBINUM_PALLET_IDS } from './orbinum-pallet-ids';
import { palletAccountId } from './pallet-account-id';

/** The shielded pool's account: it holds every shielded balance. */
export const SHIELDED_POOL_ACCOUNT = accountIdHexToSs58(
    palletAccountId(ORBINUM_PALLET_IDS.shieldedPool)
) as string;
