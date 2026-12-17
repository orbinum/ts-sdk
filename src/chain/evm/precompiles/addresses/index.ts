/**
 * Contract addresses and function selectors of the Orbinum EVM precompiles. Selectors
 * are checked against the Rust source in frame/evm/precompile, computed as
 * `bytes4(keccak256("<functionName>(<argTypes>)"))`.
 */
export { BALANCES_SEL } from './balances-sel';
export { getPrecompileLabel } from './get-precompile-label';
export { KNOWN_PRECOMPILES } from './known-precompiles';
export { PRECOMPILE_ADDR } from './precompile-addr';
