/** The 8 bytes of a `PalletId`, from its ASCII (`"orb/pool"`) or its bytes; throws on any other length. */
export function palletIdBytes(palletId: string | Uint8Array): Uint8Array {
    const bytes = typeof palletId === 'string' ? new TextEncoder().encode(palletId) : palletId;
    if (bytes.length !== 8) throw new Error('PalletId: expected 8 bytes');
    return bytes;
}
