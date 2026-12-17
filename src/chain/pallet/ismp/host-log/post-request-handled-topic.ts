import { Keccak256 } from '@polkadot-api/substrate-bindings';
import { toHex } from '../../../../foundation';

/**
 * `keccak256("PostRequestHandled(bytes32,address)")`, topic 0 of a delivery. Derived,
 * not pasted: a typo in a 32-byte constant would read as "never delivered".
 */
export const POST_REQUEST_HANDLED_TOPIC = toHex(
    Keccak256(new TextEncoder().encode('PostRequestHandled(bytes32,address)'))
);
