/** The bytes of a `0x` hex field (a module id, a body, a key, a context); anything else throws. */
const HEX = /^0x(?:[0-9a-fA-F]{2})*$/;

export function hexBytes(input: string): Uint8Array {
    if (typeof input !== 'string' || !HEX.test(input))
        throw new TypeError('ISMP request: a bytes field must be 0x hex');
    const body = input.slice(2);
    const out = new Uint8Array(body.length / 2);
    for (let i = 0; i < out.length; i++) out[i] = Number.parseInt(body.slice(i * 2, i * 2 + 2), 16);
    return out;
}
