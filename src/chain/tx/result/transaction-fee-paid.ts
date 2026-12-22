/**
 * The fee in a `TransactionPayment.TransactionFeePaid { who, actual_fee, tip }` event's
 * data, as decimal text, by name (`actual_fee`, or `actualFee` from camelCasing
 * tooling) or by position; null when absent.
 *
 * SAFETY: data with a `toJSON` key is a codec, whose `toJSON` is a method; anything else
 * there is not event data, and calling it throws rather than reading on.
 */
export function transactionFeePaid(data: unknown): string | null {
    const plain =
        data !== null && typeof data === 'object' && 'toJSON' in data
            ? (data as { toJSON(): unknown }).toJSON()
            : data;
    if (!plain || typeof plain !== 'object') return null;
    const fee = Array.isArray(plain)
        ? plain[1]
        : (Reflect.get(plain, 'actual_fee') ??
          Reflect.get(plain, 'actualFee') ??
          Reflect.get(plain, '1'));
    return typeof fee === 'bigint' || typeof fee === 'number' || typeof fee === 'string'
        ? String(fee)
        : null;
}
