/** `setCommission`'s rate in `Perbill` parts and the account every later claim pays. */
export interface NewPoolCommission {
    commission: number;
    payee: string;
}
