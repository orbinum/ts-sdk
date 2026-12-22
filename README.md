# @orbinum/ts-sdk

The public TypeScript SDK for Orbinum. It covers:
- chain access, Substrate and EVM over one connection;
- addresses and encoding;
- post-quantum notes, `orbpq1` addresses and `orbpay1:` payment requests;
- the checks a backend runs on a payment proof.

- **It holds no keys.** Nothing here derives or handles a spending key. A dapp, a script
  or an automation talks to the chain and asks an Orbinum wallet to pay; building and
  spending a note live in the wallet, behind its own trust boundary.
- **Post-quantum from the start.** Notes, addresses and payment proofs follow the
  post-quantum shielded pool; accounts can bind ML-DSA-44 keys.
- **Runs anywhere.** A browser tab, an extension service worker, React Native, Node and
  Cloudflare Workers. Backends not on Node verify payments with `orbinum-verify.wasm`, a
  WASI module.

Status: testnet. Version 0.2.0, for runtime spec 28 or later.

## Entry points

| Import                  | What it is                                                |
| ----------------------- | --------------------------------------------------------- |
| `@orbinum/ts-sdk`          | Chain access, encoding, PQ notes, payment proofs          |
| `@orbinum/ts-sdk/browser`  | Connecting a Substrate browser extension (`injectedWeb3`) |
| `@orbinum/ts-sdk/provider` | Connecting a dapp to Orbinum Wallet — no peer at runtime  |

## Documentation

### Usage: building on it

- [Getting started](docs/usage/getting-started.md): installation, requirements, entry
  points, a first connection.
- [Chain access](docs/usage/chain-access.md): `OrbinumClient` and its modules, public
  balances, submitting, forest geometry.
- [Addresses](docs/usage/addresses.md): public accounts, `orbpq1` addresses, `orbpay1:`
  requests, post-quantum accounts.
- [Verifying a payment](docs/usage/payment-proofs.md): `verifyPqPaymentProof`,
  `orbinum-verify.wasm`, and what to check before you ship it.
- [Connect a dapp](docs/usage/dapp-provider.md): `window.orbinum`, EIP-1193 and EIP-6963,
  the provider errors.
- [EVM signing](docs/usage/evm-signing.md): what an EVM account signs, for wallets.

### Security

- [Trust boundaries](docs/security/trust-boundaries.md): the custody boundary, what the
  SDK checks of a node, and what it cannot.

### Development: working on it

- [Architecture](docs/development/architecture.md): the layers and the rules the tests
  enforce, the entry points, the WASI verifier.
- [Building and testing](docs/development/building-and-testing.md): toolchain, commands,
  the test suite, the generated event fields.
- [CI and releases](docs/development/releasing.md): versioning, the CHANGELOG, the CI
  jobs, how a release is cut and published.

## Quick start

```bash
npm install @orbinum/ts-sdk polkadot-api @polkadot/util-crypto
```

```ts
import { OrbinumClient } from '@orbinum/ts-sdk';

const client = await OrbinumClient.connect({ substrateWs: 'ws://localhost:9944' });
const stats = await client.privacy.getPoolStats();
client.destroy();
```

## Repository layout

```text
.github/     CI and release workflows
docs/        the documentation above
scripts/     the generated event fields, the Javy installer
src/         foundation, protocol, chain and provider
tests/       the suite, mirroring src/, and the layering rules
wasm/        orbinum-verify.wasm, the WASI payment-proof check
CHANGELOG.md the changes of each version
```

## License

[Apache-2.0](LICENSE). See [NOTICE](NOTICE).
