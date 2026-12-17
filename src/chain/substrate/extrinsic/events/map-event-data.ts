import type { FieldGet } from '../field-get';
import { eventGetter } from './event-getter';
import {
    balancesEvents,
    evmEvents,
    operationalEvents,
    shieldedPoolEvents,
    systemEvents,
} from './groups';

type Group = (e: string, get: FieldGet, section?: string) => Record<string, unknown> | null;

const GROUPS: Array<[readonly string[], Group]> = [
    [['shieldedpool'], shieldedPoolEvents],
    [['evm', 'ethereum'], evmEvents],
    [['system'], systemEvents],
    [['balances'], balancesEvents],
    [['sudo', 'grandpa', 'transactionpayment'], operationalEvents],
];

/**
 * An event's raw data under the field names its pallet declares, for the
 * shielded-pool, EVM, Ethereum, System, Balances, Sudo, GRANDPA and
 * transaction-payment events; the data as given for any other. `method` is the event
 * name (e.g. `shielded`); `section`, its pallet. With a `section` only that pallet's
 * names apply, so another pallet's `Deposit` or `Transfer` keeps its own data; without
 * one the first pallet declaring the name wins.
 */
export function mapEventData(
    method: string,
    data: Record<string, unknown>,
    section?: string
): Record<string, unknown> {
    const event = method.toLowerCase().replace(/_/g, '');
    const pallet = section?.toLowerCase().replace(/_/g, '') || undefined;
    const get = eventGetter(data);
    for (const [sections, group] of GROUPS) {
        if (pallet !== undefined && !sections.includes(pallet)) continue;
        const mapped = group(event, get, section);
        if (mapped) return mapped;
    }
    return data;
}
