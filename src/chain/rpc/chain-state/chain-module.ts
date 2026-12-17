import type { RpcRequester } from '../types';
import { isValidator } from './is-validator';

/** The `chain_*` endpoints bound to one node: a facade over the functions of the same names. */
export class ChainModule {
    constructor(private readonly node: RpcRequester) {}

    isValidator(ss58Address: string): Promise<boolean> {
        return isValidator(this.node, ss58Address);
    }
}
