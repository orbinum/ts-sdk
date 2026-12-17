/**
 * One member of an EIP-712 struct type. `type` is an atomic type (`uint256`,
 * `address`, `bytes32`…), `string`, `bytes`, a struct name, or an array of any of them
 * (`T[]`, `T[n]`).
 */
export interface TypedDataField {
    name: string;
    type: string;
}
