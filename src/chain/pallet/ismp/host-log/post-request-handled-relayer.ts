/**
 * The relayer of a `PostRequestHandled` log: the address right-aligned in its single
 * 32-byte data word, lowercase. Null when the word is missing (a wrong address stored
 * confidently is worse than none).
 */
export function postRequestHandledRelayer(data: string): string | null {
    const body = data.startsWith('0x') ? data.slice(2) : data;
    if (body.length < 64 || !/^[0-9a-fA-F]+$/.test(body)) return null;
    return `0x${body.slice(24, 64).toLowerCase()}`;
}
