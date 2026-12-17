/** `p`, with `forget` run if it rejects, so a failed fetch is retried rather than cached. */
export function retryable<T>(p: Promise<T>, forget: () => void): Promise<T> {
    p.catch(forget);
    return p;
}
