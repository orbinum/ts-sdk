import { accountIdHexToSs58 } from '../../../../../foundation';
import { ORBINUM_PALLET_IDS, palletAccountId } from '../../../shared';

/**
 * The governance account slashes go to (`py/trsry`).
 *
 * SAFETY: a pallet account id is always 32 bytes of hex, which `accountIdHexToSs58` always
 * encodes; its `null` is only for an empty or malformed input, which a pallet id never
 * yields.
 */
export const GOVERNANCE_ACCOUNT = accountIdHexToSs58(
    palletAccountId(ORBINUM_PALLET_IDS.governance)
) as string;
