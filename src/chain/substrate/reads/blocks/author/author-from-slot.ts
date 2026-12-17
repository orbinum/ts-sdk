/**
 * The validator that authored `slot`: Aura assigns slots round-robin over the
 * session's validator set (`Session.Validators`, ordered as `Aura.Authorities`). Null
 * when the slot or the set is unknown: never a wrong attribution.
 */
export function authorFromSlot(slot: bigint | null, validators: readonly string[]): string | null {
    if (slot === null || validators.length === 0) return null;
    return validators[Number(slot % BigInt(validators.length))] ?? null;
}
