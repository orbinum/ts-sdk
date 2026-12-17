# CI and releases

## Versioning

The version is `package.json`'s. Semantic versioning; until 1.0, a minor version may
break. [`CHANGELOG.md`](../../CHANGELOG.md) follows Keep a Changelog: work lands under
`## [Unreleased]`, and the section of a version becomes its release notes.

## CI (`.github/workflows/ci.yml`)

CI runs on every push and pull request to `main` and `develop`:

| Job | Checks |
| --- | --- |
| Build and Test | `typecheck:all`, lint, format, builds the WASI verifier with Javy, runs every test with `ORBINUM_REQUIRE_WASM=1`, builds `dist/`, uploads `dist` and the tested `orbinum-verify.wasm` |
| Security | `pnpm audit --audit-level=moderate` (reported, not blocking) and a secret scan (TruffleHog, verified findings only) |
| All Checks Passed | One status for both, which names a cancelled job apart from a failed one |

A newer push to a pull request cancels its older run; a run on a branch is never
cancelled.

## Releases (`.github/workflows/release.yml`)

A release is a version bump that has passed CI. It starts when CI passes on a push to
`main`, on the commit CI tested; by hand (`workflow_dispatch`) it finishes a release that
failed, only on `main` and only if CI passed on its tip.

1. **Verify.** Reads the version from `package.json` and asks npm whether it is already
   published: a commit whose version is on npm does nothing. It requires a `## [<version>]`
   section in `CHANGELOG.md`: rename `## [Unreleased]` to `## [<version>] - <date>` before
   releasing.
2. **Build.** Builds `dist/` and takes the `orbinum-verify.wasm` CI tested, not a new
   build.
3. **Package.** `orbinum-ts-sdk-v<version>.tar.gz` (the compiled `dist/`), the wasm module and
   their SHA-256 checksums, all attested (`gh attestation verify … -R orbinum/ts-sdk`).
4. **Tag and GitHub release.** Tags the commit unless the tag is already there, so a retry
   gets past it, and publishes the release with those assets.
5. **npm.** Last: `pnpm publish --access public --provenance`. A failed publish leaves a
   tag and a release that can be retried; a published version can never be replaced.

Releases never run concurrently and are never cancelled in flight. Publishing needs the
`NPM_TOKEN` secret in this repository.

## Cutting a release

1. Bump `version` in `package.json`.
2. Rename `## [Unreleased]` in `CHANGELOG.md` to `## [<version>] - <date>`.
3. Run `pnpm check`.
4. Merge to `main`. CI passes, and the release runs on that commit.
