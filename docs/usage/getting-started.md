# Getting started

## Installation

```bash
npm install @orbinum/ts-sdk polkadot-api @polkadot/util-crypto
```

Both peers are required: the bundle imports them when it loads, so any import
of `@orbinum/ts-sdk` fails without them, whatever you use from it. The
`@orbinum/ts-sdk/provider` entry needs neither (see [Connect a dapp](dapp-provider.md)).

## Requirements

- Node 22+, or any modern browser / React Native runtime. A browser tab, an extension
  service worker, React Native, Node and Cloudflare Workers all run it.
- The peers `polkadot-api` and `@polkadot/util-crypto` for the root and `/browser`
  entries.
- A node on runtime spec 28 or later: `OrbinumClient.connect` refuses an older one
  (`MIN_SPEC_VERSION`).

## Entry points

| Import                  | What it is                                                |
| ----------------------- | --------------------------------------------------------- |
| `@orbinum/ts-sdk`          | Chain access, encoding, PQ notes, payment proofs          |
| `@orbinum/ts-sdk/browser`  | Connecting a Substrate browser extension (`injectedWeb3`) |
| `@orbinum/ts-sdk/provider` | Connecting a dapp to Orbinum Wallet — no peer at runtime  |

Each entry ships as ESM (`.mjs`), CommonJS (`.js`) and type declarations.

## What the root entry holds

```text
foundation/  encoding, addresses, balance formatting, low-level crypto
protocol/    PQ notes and addresses, the memo formats, payment proofs, tree geometry
chain/       OrbinumClient — Substrate + EVM, RPC, the pallets
```

The layers and the rule between them are in [Architecture](../development/architecture.md).

## Talk to a node

```ts
import { OrbinumClient } from '@orbinum/ts-sdk';

const client = await OrbinumClient.connect({
    substrateWs: 'ws://localhost:9944',
    evmRpc: 'http://localhost:9933',
});

const stats = await client.privacy.getPoolStats();
console.log('root:', stats.merkleRoot, 'leaves:', stats.commitmentCount);

client.destroy();
```

What the client gives and how to use it: [Chain access](chain-access.md).
