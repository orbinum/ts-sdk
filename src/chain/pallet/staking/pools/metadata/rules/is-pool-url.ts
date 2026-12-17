/** A plain `https` URL, as the runtime takes a link: a dotted lowercase host and only URL characters after it. */
export function isPoolUrl(url: string): boolean {
    if (!url.startsWith('https://')) return false;
    const rest = url.slice('https://'.length);
    const end = rest.search(/[/?#]/);
    const host = end === -1 ? rest : rest.slice(0, end);
    const tail = end === -1 ? '' : rest.slice(end);
    return (
        host.includes('.') &&
        /^[a-z0-9.-]+$/.test(host) &&
        !/^[.-]|[.-]$/.test(host) &&
        /^[A-Za-z0-9\-._~:/?#[\]@!$&'()*+,;=%]*$/.test(tail)
    );
}
