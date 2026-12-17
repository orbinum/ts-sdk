/**
 * Which kind of request an event describes (`RequestDispatched`, `RequestTimedOut`). A
 * POST is handed to a module on the destination, which may refuse it; a GET addresses
 * storage and has no receiving module, so the two fail, and succeed, differently.
 */
export type RequestKind = 'Post' | 'Get';
