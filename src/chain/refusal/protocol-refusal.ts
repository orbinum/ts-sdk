import type { RefusalDetail } from './refusal-detail';
import type { RefusalReason } from './refusal-reason';

/**
 * A call refused before signing because the chain would refuse it and still take the
 * fee: a minimum not met, a role missing, a target that cannot be nominated. Hosts
 * switch on `reason` and read `detail`; `call` names the SDK call refused. Malformed
 * arguments are not refusals: they throw a plain `Error`.
 */
export class ProtocolRefusal extends Error {
    override readonly name = 'ProtocolRefusal';

    constructor(
        readonly call: string,
        readonly reason: RefusalReason,
        message: string,
        readonly detail: RefusalDetail = {}
    ) {
        super(message);
    }
}
