/** The pallet error in a submit failure (`Module(Pallet.Error)`, as `TxResult.error` writes it), or null. */
export function parseModuleError(raw: string): { pallet: string; error: string } | null {
    const match = /Module\((\w+)\.(\w+)\)/.exec(raw);
    return match ? { pallet: match[1]!, error: match[2]! } : null;
}
