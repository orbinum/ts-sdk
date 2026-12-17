/** A unit enum variant as PAPI encodes it, or throws when `value` is not one of `variants`. */
export function unitVariant<T extends string>(value: T, variants: readonly T[], where: string) {
    if (!variants.includes(value)) throw new Error(`${where}: not one of ${variants.join(', ')}`);
    return { type: value, value: undefined };
}
