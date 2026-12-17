/** How `txLandedAfterError` polls: `attempts` rounds (6), `intervalMs` apart (5000, about 30 s across a reconnect), through an injectable `sleep`. */
export interface TxLandingPollOptions {
    attempts?: number;
    intervalMs?: number;
    sleep?: (ms: number) => Promise<void>;
}
