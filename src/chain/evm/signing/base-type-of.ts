/** An EIP-712 array type's element type, recursively: `T[]` and `T[3]` give `T`. */
export function baseTypeOf(type: string): string {
    const open = type.indexOf('[');
    return open === -1 ? type : type.slice(0, open);
}
