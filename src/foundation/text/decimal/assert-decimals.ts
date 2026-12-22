const MAX_DECIMALS = 255;

/** Throws unless `decimals` is a whole number of decimal places a token can declare (ERC-20's `uint8`, 0 to 255): a contract anyone deploys can answer any number, and scaling by ten to a huge power would stall whoever renders it. */
export function assertDecimals(decimals: number, where: string): void {
    if (!Number.isInteger(decimals) || decimals < 0 || decimals > MAX_DECIMALS) {
        throw new RangeError(`${where}: decimals must be 0 to ${MAX_DECIMALS}`);
    }
}
