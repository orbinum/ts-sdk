/**
 * Whether a leaf index is a real position in the forest: a safe integer in the u32
 * range. Every index arrives from an untrusted source (a scan hint, a decoded memo);
 * `NaN` would make every same-tree comparison false, and `Infinity` as a scan cursor
 * would resume every later scan past the end of the tree.
 */
export function isValidLeafIndex(leafIndex: number | null | undefined): leafIndex is number {
    return (
        leafIndex !== null &&
        leafIndex !== undefined &&
        Number.isSafeInteger(leafIndex) &&
        leafIndex >= 0 &&
        leafIndex < 2 ** 32
    );
}
