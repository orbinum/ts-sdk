import { accountText } from '../fields';
import type { Line } from '../fields';

/** The `member:` line of the account at the start of `args`. */
export const memberLine = (args: Uint8Array): Line => ['member', accountText(args)];
