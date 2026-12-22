import type { Eip6963ProviderDetail } from './eip6963-provider-detail';

const MAX_ID_CHARS = 256;
const MAX_ICON_CHARS = 256 * 1024;

const isText = (value: unknown, max: number): value is string =>
    typeof value === 'string' && value.length > 0 && value.length <= max;

/**
 * Whether an announcement's `detail` has the shape EIP-6963 promises. Any script on
 * the page can dispatch the event, so a dapp checks before it calls `request`; a
 * getter that throws reads as a bad shape, never as an exception. The icon must be a
 * `data:image/` URI, as the EIP requires, so a picker showing it never fetches a URL that
 * tracks the user; `uuid`, `name` and `rdns` are at most 256 characters, the icon 256 KiB.
 */
export function isEip6963ProviderDetail(value: unknown): value is Eip6963ProviderDetail {
    try {
        if (typeof value !== 'object' || value === null) return false;
        const { info, provider } = value as { info?: unknown; provider?: unknown };
        if (typeof info !== 'object' || info === null) return false;
        if (typeof provider !== 'object' || provider === null) return false;
        const { uuid, name, icon, rdns } = info as Record<string, unknown>;
        return (
            isText(uuid, MAX_ID_CHARS) &&
            isText(name, MAX_ID_CHARS) &&
            isText(rdns, MAX_ID_CHARS) &&
            isText(icon, MAX_ICON_CHARS) &&
            icon.startsWith('data:image/') &&
            typeof (provider as { request?: unknown }).request === 'function'
        );
    } catch {
        return false;
    }
}
