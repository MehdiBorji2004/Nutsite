/** Accept only absolute HTTPS links to Instagram; reject javascript:, data:, and arbitrary hosts. */
export function normalizeInstagramUrl(value: string): string | null {
  const candidate = value.trim();
  if (!candidate) return '';

  try {
    const url = new URL(candidate.startsWith('http') ? candidate : `https://${candidate}`);
    const hostname = url.hostname.toLowerCase();
    if (url.protocol !== 'https:' || !['instagram.com', 'www.instagram.com'].includes(hostname)) {
      return null;
    }
    url.username = '';
    url.password = '';
    return url.toString();
  } catch {
    return null;
  }
}
