/**
 * The EVM side of the chain: the JSON-RPC client, the explorer read model, Orbinum's
 * precompiles, the token standards, a private call's simulation and gas, EIP-1559
 * transactions and the EIP-191 and EIP-712 hashes. Optional throughout: a wallet that
 * only speaks Substrate never touches this, which is why `OrbinumClient.evm` is
 * nullable rather than throwing.
 */
export { EvmClient } from './client';
export type { EvmGasEstimateParams, EvmSend } from './client';
export {
    decodeAbiAddressWord,
    decodeAbiString,
    decodeAbiUint,
    decodeTokenTransfers,
    encodeAbiAddress,
    encodeAbiUint256,
    ERC_EVENT_TOPICS,
    ERC_SELECTORS,
    ercEventName,
} from './erc';
export type { DecodedTokenTransfer, EvmLogLike } from './erc';
export { EvmExplorer } from './explorer';
export type {
    EvmAddressInfo,
    EvmBlock,
    EvmLog,
    EvmTransaction,
    EvmTxSummary,
    TokenInfo,
    TokenTransfer,
} from './explorer';
export {
    BALANCES_SEL,
    CryptoPrecompiles,
    decodePrecompileCalldata,
    decodeUint,
    encode,
    getPrecompileLabel,
    KNOWN_PRECOMPILES,
    PRECOMPILE_ADDR,
} from './precompiles';
export type {
    AbiParam,
    DecodedPrecompile,
    EvmSigner,
    EvmTxRequest,
    KnownPrecompileInfo,
    PrecompileMethod,
} from './precompiles';
export { estimatePrivateCallGas, simulatePrivateCall } from './private-call';
export type { PrivateCallStepGas, PrivateCallStepResult } from './private-call';
export {
    encodeTypedDataType,
    personalMessageHash,
    typedDataHash,
    typedDataStructHash,
    typedDataTypeHash,
} from './signing';
export type { TypedData, TypedDataField } from './signing';
export {
    EIP1559_TRANSACTION_TYPE,
    eip1559SigningHash,
    quantityBytes,
    rlpEncode,
    serializeSignedEip1559,
} from './transaction';
export type {
    AccessListEntry,
    Eip1559Signature,
    Eip1559Transaction,
    RlpInput,
} from './transaction';
