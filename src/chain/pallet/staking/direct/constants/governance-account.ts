import { accountIdHexToSs58 } from '../../../../../foundation';
import { ORBINUM_PALLET_IDS, palletAccountId } from '../../../shared';

/** The governance account slashes go to (`py/trsry`). */
export const GOVERNANCE_ACCOUNT = accountIdHexToSs58(
    palletAccountId(ORBINUM_PALLET_IDS.governance)
) as string;
