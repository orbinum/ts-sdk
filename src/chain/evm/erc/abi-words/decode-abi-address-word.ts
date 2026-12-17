/** The address in a 32-byte ABI word or log topic: its last 20 bytes, lowercase `0x` hex. */
export function decodeAbiAddressWord(word: string | undefined): string {
    return `0x${(word ?? '').slice(-40).toLowerCase().padStart(40, '0')}`;
}
