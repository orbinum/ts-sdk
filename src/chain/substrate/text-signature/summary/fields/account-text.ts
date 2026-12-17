import { toHex } from '../../../../../foundation';
import { SCALE_SIZE } from '../scale';

const EVM_ACCOUNT_MARKER = 12;

/**
 * The account at `at`: an EVM account (`[address ‖ 0x00×12]`) as its 20-byte address,
 * the way its owner knows it, any other in full. The lengths differ, so an account
 * sharing an EVM address's first 20 bytes never looks like it.
 */
export function accountText(bytes: Uint8Array, at = 0): string {
    const id = bytes.slice(at, at + SCALE_SIZE.ACCOUNT_ID);
    const evm = id.slice(SCALE_SIZE.ACCOUNT_ID - EVM_ACCOUNT_MARKER).every((b) => b === 0);
    return toHex(evm ? id.slice(0, SCALE_SIZE.ACCOUNT_ID - EVM_ACCOUNT_MARKER) : id);
}
