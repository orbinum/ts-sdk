import type { RpcRequester } from '../../../rpc';
import type { DynamicBuilder } from '../../decoders';

/** What reading a block needs of a client: raw requests and the connected runtime's builder. */
export interface BlockSource extends RpcRequester {
    getDynamicBuilder(blockHash?: string): Promise<DynamicBuilder>;
}
