import { accountIdHexToSs58 } from '../../../../../foundation';
import { ORBINUM_PALLET_IDS, palletAccountId } from '../../../shared';

/** The account the era's fees collect in until the era pays them out (`orb/feep`). */
export const ERA_FEE_POOL_ACCOUNT = accountIdHexToSs58(
    palletAccountId(ORBINUM_PALLET_IDS.eraFeePool)
) as string;
