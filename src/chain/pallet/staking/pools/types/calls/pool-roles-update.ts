/**
 * `nominationPools.updateRoles`, per role: an address to set, `null` to remove the
 * role, or left out to keep it. Without a root, no one can change the pool's roles or
 * commission again.
 */
export type PoolRolesUpdate = Partial<Record<'root' | 'nominator' | 'bouncer', string | null>>;
