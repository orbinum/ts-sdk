/** A pool's roles. The depositor is fixed; the others can be unset. */
export interface PoolRoles {
    depositor: string;
    root: string | null;
    nominator: string | null;
    bouncer: string | null;
}
