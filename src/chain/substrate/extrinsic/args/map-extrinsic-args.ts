import type { FieldGet } from '../field-get';
import { argGetter } from './arg-getter';
import {
    balancesArgs,
    evmArgs,
    grandpaArgs,
    shieldedPoolArgs,
    sudoArgs,
    systemArgs,
    timestampArgs,
} from './pallets';

const ethereumArgs = (m: string, get: FieldGet) =>
    m === 'transact' ? { transaction: get(0, 'transaction') } : null;

const BY_PALLET: Record<string, (m: string, get: FieldGet) => Record<string, unknown> | null> = {
    system: systemArgs,
    timestamp: timestampArgs,
    balances: balancesArgs,
    sudo: sudoArgs,
    grandpa: grandpaArgs,
    shieldedpool: shieldedPoolArgs,
    ethereum: ethereumArgs,
    evm: evmArgs,
};

/**
 * An extrinsic's raw args under the field names its pallet `section` (e.g.
 * `shieldedPool`) declares for call `method` (e.g. `shield`); the args as given for a
 * call not known here, or when there are none.
 */
export function mapExtrinsicArgs(
    section: string,
    method: string,
    args: Record<string, unknown>
): Record<string, unknown> {
    if (!args || Object.keys(args).length === 0) return args;
    const mapper = BY_PALLET[section.toLowerCase()];
    return mapper?.(method.toLowerCase(), argGetter(args)) ?? args;
}
