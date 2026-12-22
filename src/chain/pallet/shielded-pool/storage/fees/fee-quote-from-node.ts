import { u128FromNode } from '../../../shared/answers';

/** A fee quote the node answered (`Option<u128>`): null for a spend the pool would refuse, else the checked amount. */
export function feeQuoteFromNode(raw: unknown, what: string): bigint | null {
    return raw === undefined || raw === null ? null : u128FromNode(raw, what);
}
