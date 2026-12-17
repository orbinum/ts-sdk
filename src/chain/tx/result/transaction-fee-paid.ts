/**
 * The fee in a `TransactionPayment.TransactionFeePaid { who, actual_fee, tip }` event's
 * data, as decimal text, by name (`actual_fee`, or `actualFee` from camelCasing
 * tooling) or by position; null when absent.
 */
export function transactionFeePaid(data: unknown): string | null {
    const plain =
        data !== null && typeof data === 'object' && 'toJSON' in data
            ? (data as { toJSON(): unknown }).toJSON()
            : data;
    if (!plain || typeof plain !== 'object') return null;
    const fee = Array.isArray(plain)
        ? plain[1]
        : ((plain as Record<string, unknown>)['actual_fee'] ??
          (plain as Record<string, unknown>)['actualFee'] ??
          (plain as Record<string, unknown>)['1']);
    return typeof fee === 'bigint' || typeof fee === 'number' || typeof fee === 'string'
        ? String(fee)
        : null;
}
