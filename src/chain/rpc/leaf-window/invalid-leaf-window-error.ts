/** A `privacy_getLeafWindow` response that does not answer the request it was sent for. */
export class InvalidLeafWindowError extends Error {
    constructor(reason: string) {
        super(`invalid leaf window: ${reason}`);
        this.name = 'InvalidLeafWindowError';
    }
}
