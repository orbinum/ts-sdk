import { POOL_NAME_MAX_BYTES } from '../limits';

/** ASCII letters and digits, in words one space apart, as the runtime takes a name. */
export function isPoolName(name: string): boolean {
    return name.length <= POOL_NAME_MAX_BYTES && /^[A-Za-z0-9]+( [A-Za-z0-9]+)*$/.test(name);
}
