const ORB_DECIMALS = 18;

/** `amount` with ORB's 18 decimals and no unit (`1.5`, `2`), as pool points are shown. */
export function formatUnits(amount: bigint): string {
    const unit = 10n ** BigInt(ORB_DECIMALS);
    const fraction = (amount % unit).toString().padStart(ORB_DECIMALS, '0').replace(/0+$/, '');
    return `${amount / unit}${fraction ? `.${fraction}` : ''}`;
}
