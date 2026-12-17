import { u32 } from '@polkadot-api/substrate-bindings';
import type { Line } from '../fields';

/** The `pool:` line of a `u32` pool id at the start of `args`. */
export const poolLine = (args: Uint8Array): Line => ['pool', String(u32.dec(args))];
