/** The pool-admission code inside a raw error (`Custom error: N`), or null. */
export function extractPoolRejection(raw: string): number | null {
    const code = raw.match(/Custom(?: error:|\()\s*(\d+)/)?.[1];
    return code === undefined ? null : Number(code);
}
