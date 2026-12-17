import { checkPqRecipient } from '../../src/protocol/pq-address';
import {
    commitmentLeafIndexKey,
    commitmentMemoKey,
    encodeCommitmentMemo,
} from '../../src/protocol/chain-lookup/storage';
import { checkPqPaymentProof, decodePqPaymentProof } from '../../src/protocol/pq-payment';

const VALUE = /^(0|[1-9]\d{0,38})$/;
const ASSET = /^(0|[1-9]\d{0,9})$/;
const U32_MAX = 0xffff_ffff;
const U128_MAX = (1n << 128n) - 1n;

const plain = (value: unknown): unknown =>
    JSON.parse(JSON.stringify(value, (_, v) => (typeof v === 'bigint' ? v.toString() : v)));

/**
 * What `orbinum-verify.wasm` computes, as a pure function: `checkPqPaymentProof` over
 * JSON, for backends that are not on Node (Python, Go, PHP, Ruby… through any WASI
 * runtime), kept apart from the stdin/stdout glue so it is tested as plain TypeScript.
 *
 *     in:  {"proof":"orbproof1:…","address":"orbpq1…","bundle":"0x…","value":"1500","assetId":"0"}
 *     out: {"ok":true,"payment":{…},"storageKey":"0x…","memoStorageKey":"0x…","memoStorageValue":"0x…"}
 *        | {"ok":false,"reason":"invalid-proof"|"wrong-asset"|"wrong-amount","payment"?:…}
 *        | {"error":"…"}
 *
 * `bundle` is the payee's own key bundle, the one its `address` commits to: the host
 * stores both with its account. An `error` means the REQUEST is wrong (a missing field,
 * a bundle that is not the address's): a bug to fix, not a customer to refuse. There is
 * no default asset: a host that forgets it must not accept native payments for an order
 * priced in another asset. Bigints come back as decimal strings, since JSON has none and
 * a float would round amounts. The chain check stays with the host, which already talks
 * to its node: on `ok: true` it reads, at the same `head = chain_getFinalizedHead()`,
 * `state_getStorage(storageKey, head)` (non-null means paid and final, null not paid or
 * not final yet: retry in a few seconds) and `state_getStorage(memoStorageKey, head)`,
 * which must equal `memoStorageValue` exactly; any other answer means the proof names a
 * memo the chain did not store and the proof is refused. An RPC error means retry. Then
 * it stores `commitmentHex` with the order under a unique constraint: one payment, one
 * order.
 */
export function handle(input: unknown): unknown {
    if (typeof input !== 'object' || input === null || Array.isArray(input))
        return { error: 'input must be a JSON object' };
    const { proof, address, bundle, value, assetId } = input as Record<string, unknown>;
    if (typeof proof !== 'string') return { error: 'proof must be a string' };
    if (typeof address !== 'string') return { error: 'address must be an orbpq1 string' };
    if (typeof bundle !== 'string') return { error: 'bundle must be a hex string' };
    if (typeof value !== 'string' || !VALUE.test(value) || BigInt(value) > U128_MAX)
        return { error: 'value must be a decimal u128 string of the smallest unit' };
    if (typeof assetId !== 'string' || !ASSET.test(assetId) || Number(assetId) > U32_MAX)
        return { error: 'assetId must be a decimal u32 string' };
    const recipient = checkPqRecipient(address, bundle);
    if (!recipient) return { error: 'bundle is not the one address commits to' };
    try {
        const result = checkPqPaymentProof(proof, {
            recipient,
            expected: { value: BigInt(value), assetId: Number(assetId) },
        });
        if (!result.ok) return plain(result);
        const { commitmentHex } = result.payment;
        return plain({
            ...result,
            storageKey: commitmentLeafIndexKey(commitmentHex),
            memoStorageKey: commitmentMemoKey(commitmentHex),
            memoStorageValue: encodeCommitmentMemo(decodePqPaymentProof(proof)!.memo),
        });
    } catch (error) {
        return { error: error instanceof Error ? error.message : String(error) };
    }
}
