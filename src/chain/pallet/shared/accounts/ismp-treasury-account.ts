import { accountIdHexToSs58 } from '../../../../foundation';
import { ORBINUM_PALLET_IDS } from './orbinum-pallet-ids';
import { palletAccountId } from './pallet-account-id';

/** The ISMP treasury account: relayer fees collect here. */
export const ISMP_TREASURY_ACCOUNT = accountIdHexToSs58(
    palletAccountId(ORBINUM_PALLET_IDS.ismpTreasury)
) as string;
