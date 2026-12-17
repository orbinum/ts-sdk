import { answer } from './io';

/**
 * `orbinum-verify.wasm`: a WASI command built with Javy. Reads one JSON request on
 * stdin and writes one JSON answer on stdout (`handle`).
 */
Javy.IO.writeSync(1, new TextEncoder().encode(`${JSON.stringify(answer())}\n`));
