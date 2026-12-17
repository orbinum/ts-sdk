/** The UTF-8 bytes of a state machine's display id (`"SUBSTRATE-orbi"`), as ISMP hashes it. */
export function textBytes(input: string): Uint8Array {
    if (typeof input !== 'string' || input.length === 0)
        throw new TypeError('ISMP request: a state machine id must be a non-empty string');
    return new TextEncoder().encode(input);
}
