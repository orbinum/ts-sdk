/** An era whose reward a validator (and its nominators) can still claim. */
export interface PendingPayout {
    validator: string;
    era: number;
}
