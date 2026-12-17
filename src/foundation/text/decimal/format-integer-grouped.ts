/**
 * An integer part grouped in thousands with commas, whatever the runtime locale, so
 * every amount reads the same and matches what an amount input accepts back. Groups by
 * slicing rather than a lookahead regex, whose cost grows with the square of the
 * digit count.
 */
export function formatIntegerGrouped(intPart: string): string {
    const digits = intPart || '0';
    if (!/^\d+$/.test(digits)) return digits;
    const head = digits.length % 3 || 3;
    let out = digits.slice(0, head);
    for (let i = head; i < digits.length; i += 3) out += ',' + digits.slice(i, i + 3);
    return out;
}
