# Verifying a payment in your backend

A private payment returns a payment proof (`orbproof1:`): the note's commitment, the memo
the payer put on chain and the one-time key that opens it. Your backend checks it with
your **public** address and bundle alone (no secret on the server) and confirms the note
is in a **finalized** block.

## On Node: `verifyPqPaymentProof`

```ts
import { checkPqRecipient, OrbinumClient, verifyPqPaymentProof } from '@orbinum/ts-sdk';

const client = await OrbinumClient.connect({ substrateWs: 'wss://your-node' });
const result = await verifyPqPaymentProof(order.paymentProof, {
    recipient: checkPqRecipient(myAddress, myBundle)!, // yours, public
    tree: client.privacy,
    expected: { value: order.amount, assetId: 0 },
});
if (result.ok) markPaid(order, result.payment.commitmentHex); // one payment, one order
```

The key must open the memo, and the note it describes, owned by you, must hash to the
proof's commitment: a key for another payee or another note is refused.

A valid proof does not mean your wallet's scan will find the note: the payer picks the
memo's key and tag. Import the note from the proof you accept (`@orbinum/wallet-sdk`'s
`PqSession.importPaymentProof`) instead of waiting for the scan; the proof carries
everything the note needs.

`ok: false` carries a `reason`:

| Reason                        | Meaning                                                                                          |
| ----------------------------- | ------------------------------------------------------------------------------------------------ |
| `invalid-proof`               | The proof is malformed, or its memo is not the one the chain stored with the note, byte for byte |
| `wrong-asset`, `wrong-amount` | The note is not what the order expects                                                           |
| `not-on-chain`                | No such note on chain                                                                            |
| `not-final`                   | Landed, not finalized yet: retry in a few seconds                                                |

A node that cannot answer throws, so you retry instead of rejecting a paid order.
`finality: 'best'` accepts the node's best block instead: faster, but a reorganisation
can revert it; only for amounts you can afford to lose.

## Not on Node: `orbinum-verify.wasm`

Each release ships `orbinum-verify.wasm`, a WASI command that runs the same offline check
(`checkPqPaymentProof`) from any language: one JSON request on stdin, one JSON answer on
stdout. Your backend then asks its node about the commitment itself.

```sh
echo '{"proof":"orbproof1:…","address":"orbpq1…","bundle":"0x…","value":"1500","assetId":"0"}' | wasmtime orbinum-verify.wasm
# {"ok":true,"payment":{"commitmentHex":"0x…","value":"1500","assetId":0},
#  "storageKey":"0x…","memoStorageKey":"0x…","memoStorageValue":"0x…"}
```

On `ok: true`, take `head = chain_getFinalizedHead()` on your node and read two keys at it:

- `state_getStorage(storageKey, head)`: non-null means paid and final; null means not
  paid, or not final yet (retry in a few seconds).
- `state_getStorage(memoStorageKey, head)` must equal `memoStorageValue` exactly; any other
  answer means the proof names a memo the chain did not store, and you must refuse it.

An RPC error means retry. `assetId` is required. A bundle that is not the address's is an
`error`: a bug in your request, not a refused customer. A request that nests deeper than a
flat object is refused before it is parsed.

The released module is the exact build CI tested, attested:
`gh attestation verify orbinum-verify.wasm -R orbinum/ts-sdk`. Python (`wasmtime`), Go
(`wazero`), Rust, PHP and Ruby all embed WASI modules.

## Before you ship it

- **One payment, one order.** Key orders on the verified `commitmentHex`, under a unique
  constraint written with the order. Never on a `txHash`, a leaf index or your
  `reference`: a payer can repeat or change those.
- **Trust your node.** The chain check believes the node that answers it, and names the
  commitment to it. Run one, or use one you trust; for large amounts, ask two independent
  nodes and require both to agree.
- **Wait for finality.** The default; `finality: 'best'` trades it for speed.
- **Import the note from the proof you accept.** A valid proof does not show your wallet's
  scan will find the note: the payer picks the memo's key and tag. Import it from the
  proof (`@orbinum/wallet-sdk`'s `PqSession.importPaymentProof`); the proof carries all
  the note needs, so the funds are yours either way.
- **A proof is a bearer token.** Whoever holds it can present it, and it reveals that
  payment's amount and asset (nothing about the payer's other notes, nor the rest of your
  channel with the payer: the key opens one memo). Accept it only inside the session that
  created the order it pays, over TLS; do not log it.
- **Keep the proof until your wallet lists the note.** A verified proof shows the note is
  yours to spend; your wallet finds it by scanning the chain. Should a rescan not show it,
  the proof is what lets you recover it, so store it (encrypted, with the order) until the
  note appears.
