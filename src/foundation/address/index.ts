/**
 * The three spellings of an Orbinum account (a 20-byte EVM address, a 32-byte
 * AccountId32 and its SS58 form), the runtime's one mapping between them
 * (`AccountId32 = H160 ++ [0x00; 12]`, a suffix), Solana's spelling of an ed25519
 * account, and post-quantum accounts (a hash of
 * an ML-DSA-44 key, then `00 50 51 01`). Every decode answers null
 * rather than throwing: an address is ordinary input.
 */
export { isEvmAddress, normalizeEvmAddress, parseEvmAddress } from './evm';
export {
    accountIdHexToSs58,
    addressToAccountIdHex,
    isPalletAccount,
    isSubstrateAddress,
    ORBINUM_SS58_PREFIX,
    substrateSs58ToAccountIdHex,
} from './account';
export {
    evmToImplicitSubstrate,
    evmToMappedAccountHex,
    evmToSubstrate,
    implicitSubstrateToEvm,
    isImplicitEvmAccount,
    isUnifiedAddress,
    substrateToEvm,
} from './mapping';
export { ML_DSA_44, pqAccountId, pqAddress } from './pq';
export { solanaToSs58, ss58ToSolana } from './solana';
