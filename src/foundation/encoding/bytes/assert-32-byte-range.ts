/**
 * Refuses a value that cannot be spelled in 32 unsigned bytes.
 *
 * Both failures are otherwise silent and produce wrong bytes: a negative converges
 * to 32×`0xFF` under an arithmetic shift, and a value past 2^256 loses its high bits.
 * These bytes become commitments and nullifiers, where a wrong value is a note
 * nobody can ever find or spend.
 */
export function assert32ByteRange(n: bigint, fn: string): void {
    if (n < 0n || n >= 1n << 256n) {
        throw new RangeError(`${fn}: value does not fit in 32 bytes`);
    }
}
