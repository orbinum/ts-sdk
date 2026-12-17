/**
 * What a caller awaiting a connection gets when `reset()` overtook it: ask for the
 * client again (a new provider, or this one once it reconnects) rather than reporting a
 * failure.
 */
export class ConnectionSupersededError extends Error {
    constructor() {
        super('Connection attempt superseded by reset()');
        this.name = 'ConnectionSupersededError';
    }
}
