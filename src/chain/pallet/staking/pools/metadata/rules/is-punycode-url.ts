/**
 * Whether a link's host has an internationalized label (`xn--`, punycode). The runtime
 * takes it, but a browser may show it in Unicode, where it can imitate another site's
 * name: a client should say so beside it.
 */
export function isPunycodeUrl(url: string): boolean {
    const host = url.replace(/^https:\/\//, '').split(/[/?#]/, 1)[0] ?? '';
    return host.split('.').some((label) => label.startsWith('xn--'));
}
