/** A safe leaf index, or a throw: a node answering nonsense must never confirm a payment. */
export function leafIndexOrThrow(value: unknown): number {
    if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) {
        throw new Error('payment verification: the node returned an invalid leaf index');
    }
    return value;
}
