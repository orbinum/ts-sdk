/**
 * A URL cut to its scheme and host, for messages and logs: a node URL often carries an
 * API key in its path or query, or credentials before the host, and an error that
 * quotes it whole ends up wherever errors are reported. Anything that is not a URL
 * becomes `<url>`.
 */
export function urlOrigin(url: unknown): string {
    if (typeof url !== 'string') return '<url>';
    const match = /^([a-z][a-z0-9+.-]*:\/\/)(?:[^@/?#]*@)?([^/?#]*)/i.exec(url.trim());
    return match && match[2] ? `${match[1]}${match[2]}` : '<url>';
}
