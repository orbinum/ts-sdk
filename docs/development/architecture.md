# Architecture

## Layers

The source is four layers, and dependencies point one way:

```text
foundation → protocol → chain → provider
```

| Layer | Holds |
| --- | --- |
| `foundation/` | Encoding (hex, bytes, base64), addresses (account, EVM, post-quantum, Solana, mapping), balance and amount text, low-level crypto (field, Poseidon1, WebCrypto) |
| `protocol/` | What anyone may compute about the pool: PQ notes, `orbpq1` addresses, the memo formats, payment proofs and requests, forest geometry, Merkle paths, bound spends, node error codes |
| `chain/` | `OrbinumClient`: the Substrate and EVM clients, RPC, each pallet's module, transaction submission and results, refusal codes, the runtime's generated event fields |
| `provider/` | The dapp-facing entry (`@orbinum/ts-sdk/provider`): `window.orbinum`, EIP-1193 and EIP-6963, the provider errors and the guards on their params |

`tests/layering.test.ts` enforces two rules, by the path each relative import resolves to:

- **A layer never imports a higher one.** `provider` sits on top: it may read the layers
  below (the private-call limits), and nothing below may depend on it.
- **`protocol` reads `foundation` only through `encoding`, `crypto` and `address/evm`.**
  The WASI verifier bundles `protocol` alone, and the rest of `address` brings
  `@polkadot/util-crypto`, which it cannot bundle.

## Source rules

`@orbinum/arch` (`pnpm arch`, part of `pnpm check`) reads every file of `src/` and `tests/`
and refuses:

- a file without one JSDoc header right after its imports, or with any other comment;
- more than one exported function or class per file, and a barrel (`index.ts`) that does
  more than re-export;
- an import that enters another folder past its barrel, or a layer importing one of the
  same or a higher rank (`arch.config.json` ranks `foundation`, `protocol`, `chain` and
  `provider`, as above);
- an instance built at module scope;
- a cast without its own `SAFETY:` paragraph in the header, saying what guarantees it;
- a test outside the folder that mirrors what it tests, or a `vi.mock` of a module that
  does not exist.

## Entry points

`tsdown.config.mjs` builds three entries, each as ESM, CommonJS and declarations, with
the file names the `exports` of `package.json` name (`.js`, `.mjs`, `.d.ts`):

| Entry | Source |
| --- | --- |
| `index` | `src/index.ts` |
| `browser` | `src/browser.ts` |
| `provider` | `src/provider/index.ts`, kept free of peers |

The package is `sideEffects: false`.

## The WASI verifier

`wasm/` is `orbinum-verify.wasm`, a WASI command built with Javy from its own tsdown
config: it reads one JSON request on stdin, runs the offline payment-proof check and
writes one JSON answer on stdout (`handle`, `io`, `main.ts`). It bundles `protocol` and
the parts of `foundation` the layering test allows.

## Lint rules

`.oxlintrc.json` cannot carry comments, so the reason for each rule turned off lives in
`.oxlintrc.README.md`. Anything not listed there is on.
