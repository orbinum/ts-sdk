import { accountIdHexToSs58 } from '../../../../../foundation';
import { ORBINUM_PALLET_IDS, palletAccountId } from '../../../shared';

/**
 * The account the era's fees collect in until the era pays them out (`orb/feep`).
 *
 * SAFETY: a pallet account id is always 32 bytes of hex, which `accountIdHexToSs58` always
 * encodes; its `null` is only for an empty or malformed input, which a pallet id never
 * yields.
 */
export const ERA_FEE_POOL_ACCOUNT = accountIdHexToSs58(
    palletAccountId(ORBINUM_PALLET_IDS.eraFeePool)
) as string;
