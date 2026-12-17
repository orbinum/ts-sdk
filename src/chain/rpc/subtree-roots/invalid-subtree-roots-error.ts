/** A `privacy_getSubtreeRoots` response that does not answer the request it was sent for. */
export class InvalidSubtreeRootsError extends Error {
    constructor(reason: string) {
        super(`invalid subtree roots: ${reason}`);
        this.name = 'InvalidSubtreeRootsError';
    }
}
