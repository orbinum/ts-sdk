import type { PoolRolesUpdate } from '../../../types';
import { poolIdArg, roleOp } from '../shared';

/** `update_roles`' arguments: the pool and one `ConfigOp` per role; at least one must change. */
export function updateRolesCallArgs(id: number, roles: PoolRolesUpdate) {
    const { root, nominator, bouncer } = roles;
    if (root === undefined && nominator === undefined && bouncer === undefined) {
        throw new Error('updateRoles: no role to change');
    }
    return {
        pool_id: poolIdArg(id, 'updateRoles'),
        new_root: roleOp(root, 'updateRoles.root'),
        new_nominator: roleOp(nominator, 'updateRoles.nominator'),
        new_bouncer: roleOp(bouncer, 'updateRoles.bouncer'),
    };
}
