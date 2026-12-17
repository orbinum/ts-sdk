/** ECRecover's 128-byte input: `hash(32) ‖ v(32, uint256 right-aligned, 27 or 28) ‖ r(32) ‖ s(32)`. */
export function ecdsaInput(hash: Uint8Array, v: 27 | 28, r: Uint8Array, s: Uint8Array): Uint8Array {
    const input = new Uint8Array(128);
    input.set(hash.slice(0, 32), 0);
    input[63] = v;
    input.set(r.slice(0, 32), 64);
    input.set(s.slice(0, 32), 96);
    return input;
}
