import { assertAmount, toSs58 } from '../../../../../shared';
import type { CreatePoolParams } from '../../../types';

/** `create`'s arguments: a positive first bond and the three roles. */
export function createCallArgs({ amount, root, nominator, bouncer }: CreatePoolParams) {
    assertAmount(amount, 'create.amount');
    return {
        amount,
        root: toSs58(root, 'create.root'),
        nominator: toSs58(nominator, 'create.nominator'),
        bouncer: toSs58(bouncer, 'create.bouncer'),
    };
}
