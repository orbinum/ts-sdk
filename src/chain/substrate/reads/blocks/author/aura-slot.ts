/**
 * The slot of a block, from its Aura `PreRuntime` digest (`06` PreRuntime, `61757261`
 * "aura", `20` compact length 8, then the u64 LE slot), or null when absent (the
 * genesis block was not authored). Aura carries ONLY the slot: the author is not in
 * the header (unlike Babe, whose digest names the authority), so it is
 * `authorFromSlot(slot, validators)`.
 */
export function auraSlot(logs: string[]): bigint | null {
    for (const log of logs) {
        const hex = (log.startsWith('0x') ? log.slice(2) : log).toLowerCase();
        if (!hex.startsWith('066175726120') || hex.length < 28) continue;
        const le = hex.slice(12, 28).match(/../g)!;
        return BigInt('0x' + le.toReversed().join(''));
    }
    return null;
}
