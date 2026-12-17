# Chain access

## `OrbinumClient`

One connection to an Orbinum node, with every module hanging off it. Build it once and
hold it: the modules share one transport, so a second client means a second WebSocket and
two views of chain state that can disagree. An application that manages its own PAPI
connection passes it as `papi`, and `destroy` leaves that client running.

The client has no heartbeat and no reconnection: a dropped connection surfaces only as
failing requests. Anything long-lived prefers `OrbinumClientProvider`.

`connect` throws when the node does not answer in time or runs a runtime older than
`MIN_SPEC_VERSION`.

| Member | What it is |
| --- | --- |
| `substrate` | The shared transport, for RPC this SDK does not wrap |
| `evm`, `evmExplorer` | EVM JSON-RPC and its explorer reads; null without `evmRpc` |
| `precompiles` | The cryptographic precompiles; null without `evmRpc` |
| `balances` | Public balances: read, follow, `transferKeepAlive` |
| `shieldedPool` | The pool: a shield signed by any key, an Ethereum one included; spends unsigned |
| `privacy` | The node's privacy RPC: pool stats, the Merkle root and proofs, subtree roots, leaf windows, a commitment's memo and finalized index, nullifier status |
| `accountKeys` | Post-quantum keys bound to accounts, rotation, the switch that turns classical signatures off |
| `evmPallet` | EVM calls and deployments through signed extrinsics, so a post-quantum key reaches the EVM |
| `staking`, `pools`, `privateStaking` | Staking, nomination pools and private staking |
| `zkVerifier` | How many proofs each STARK statement checked and verified |
| `ismp` | ISMP reads (dispatching is a root-only extrinsic) |
| `chain` | Node RPC about the chain: `isValidator` |

## Public balances

Show the balance the node holds, at its best block. An indexer's copy trails the chain:
read it for history, and the node for what to show.

```ts
import { EvmClient, readAccountBalance } from '@orbinum/ts-sdk';

// One JSON-RPC call (state_getStorage) over HTTP: no WebSocket opened.
const { free } = await readAccountBalance(new EvmClient('http://localhost:9933'), '5F…');

// Or follow it, block by block, over a connected client.
const stop = client.balances.watch('5F…', ({ free }) => render(free));
```

`readAccountBalance` takes anything with a JSON-RPC `request`; an account never seen reads
as zeros, and an answer that is not an `AccountInfo` throws. `systemAccountKey` and
`decodeAccountInfo` are the storage key and decoder both share.

## Submitting transactions

Every signed submit (`submitSigned`, `signAndSubmit`, each module's calls) is pinned to one
chain: `OrbinumClient.connect` takes `expectedGenesis`, and without it pins the node's own
genesis at connect. `signAndSubmitTx(tx, signer, expectedGenesis, options)` requires the
genesis. See [Trust boundaries](../security/trust-boundaries.md).

Spends of the shielded pool are not built here: they need the wallet root (see
[the custody boundary](../security/trust-boundaries.md#the-custody-boundary)).

## Forest geometry

```ts
import { isValidLeafIndex, treeIdOf, LEAVES_PER_TREE } from '@orbinum/ts-sdk';

isValidLeafIndex(leafIndex); // a leaf index from an untrusted source is real?
treeIdOf({ leafIndex }); // which forest tree that leaf lives in
```

`PrivacyModule.getLeafWindow` reads the commitments of a 1024-leaf window from the node,
and `verifyPath` checks a Merkle path against a root.
