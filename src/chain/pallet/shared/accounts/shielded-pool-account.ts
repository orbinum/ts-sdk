import { accountIdHexToSs58 } from '../../../../foundation';
import { ORBINUM_PALLET_IDS } from './orbinum-pallet-ids';
import { palletAccountId } from './pallet-account-id';

/**
 * The shielded pool's account: it holds every shielded balance.
 *
 * SAFETY: a pallet account id is always 32 bytes of hex, which `accountIdHexToSs58` always
 * encodes; its `null` is only for an empty or malformed input, which a pallet id never
 * yields.
 */
export const SHIELDED_POOL_ACCOUNT = accountIdHexToSs58(
    palletAccountId(ORBINUM_PALLET_IDS.shieldedPool)
) as string;
