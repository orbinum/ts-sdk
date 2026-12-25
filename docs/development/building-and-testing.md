# Building and testing

## Toolchain

- Node 22+ and pnpm (the version is pinned in `packageManager`).
- TypeScript 7, tsdown for the build, Vitest for the tests, oxlint and oxfmt for lint and
  format.
- Javy, only for the WASI verifier. `scripts/install-javy.sh` installs one pinned
  release on a Linux x86_64 machine and refuses it unless it matches the recorded
  checksum.

```sh
pnpm install --frozen-lockfile
```

## Commands

| Command | What it does |
| --- | --- |
| `pnpm build` | Builds `dist/` with tsdown |
| `pnpm clean` | Removes `dist/` and `dist-wasm/` without deleting installed dependencies or lockfiles |
| `pnpm build:wasm` | Builds `dist-wasm/orbinum-verify.wasm` (needs Javy on the `PATH`) |
| `pnpm typecheck` | Type-checks `src/` |
| `pnpm typecheck:all` | Type-checks `src/` and `tests/` |
| `pnpm lint` | oxlint |
| `pnpm format` / `pnpm format:check` | oxfmt over `src/`, `tests/` and `wasm/` |
| `pnpm test` / `pnpm test:watch` | Vitest |
| `pnpm check` | Everything a change must pass: typecheck, lint, format, build, test |
| `pnpm gen:events` | Regenerates the runtime's event fields from a node (below) |

## Tests

`tests/` mirrors `src/` (`foundation`, `protocol`, `chain`, `provider`), plus:

- `layering.test.ts`: the layer rules (see [Architecture](architecture.md));
- `types/`: the pallet-event and ISMP types;
- `wasm/`: the WASI verifier, run against the same vectors as the library. Without a
  built `dist-wasm/orbinum-verify.wasm` these tests skip; with `ORBINUM_REQUIRE_WASM=1`
  (as in CI) a missing module fails instead;
- `fixtures/` and `helpers/`: shared data and builders.

The suite needs no node. Tests run in forks with a 30 s timeout: they build real notes,
which fits the default timeout on an idle machine but not beside a build.

## The runtime's event fields

`src/chain/runtime/generated/` holds every runtime event's field names and the spec they
were read from. Regenerate them against a node on the target runtime:

```sh
node scripts/gen-event-fields.mjs http://127.0.0.1:9944   # or: pnpm gen:events
```
