export interface IntakeValidationResult {
  valid: boolean;
  errors: {
    name?: string;
    url?: string;
  };
  normalizedName?: string;
  normalizedUrl?: string;
  domain?: string;
}

const PRIVATE_IPV4_RANGES = [
  /^0\./,
  /^10\./,
  /^127\./,
  /^169\.254\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
  /^192\.168\./,
  /^100\.(6[4-9]|[7-9]\d|1[0-1]\d|12[0-7])\./,
];

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  'localhost.localdomain',
  'ip6-localhost',
  'ip6-loopback',
  'metadata.google.internal',
  'metadata',
  '0.0.0.0',
  '::1',
]);

export function isSafePublicHostname(hostname: string): boolean {
  const lower = hostname.trim().toLowerCase().replace(/^\[|\]$/g, '');
  if (!lower) return false;
  if (BLOCKED_HOSTNAMES.has(lower)) return false;
  if (
    lower.endsWith('.local') ||
    lower.endsWith('.internal') ||
    lower.endsWith('.localhost') ||
    lower.endsWith('.arpa')
  ) {
    return false;
  }

  // Block IPv6 loopback/private/link-local literals
  if (lower.includes(':')) {
    if (
      lower === '::' ||
      lower === '::1' ||
      lower.startsWith('fc') ||
      lower.startsWith('fd') ||
      lower.startsWith('fe80') ||
      lower.startsWith('::ffff:127.') ||
      lower.startsWith('::ffff:10.') ||
      lower.startsWith('::ffff:192.168.') ||
      lower.startsWith('::ffff:169.254.')
    ) {
      return false;
    }
    return true;
  }

  // Block decimal / octal / hex IPv4 tricks and private IPv4 ranges
  if (/^\d+$/.test(lower) || /^0x[0-9a-f]+$/i.test(lower)) {
    return false;
  }
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(lower)) {
    return !PRIVATE_IPV4_RANGES.some((pattern) => pattern.test(lower));
  }

  // Must contain a valid domain dot and non-empty labels
  if (!lower.includes('.')) return false;
  const labels = lower.split('.');
  if (labels.some((l) => !l || l.length > 63 || !/^[a-z0-9-]+$/.test(l) || l.startsWith('-') || l.endsWith('-'))) {
    return false;
  }
  const tld = labels[labels.length - 1];
  if (tld.length < 2 || /^\d+$/.test(tld)) {
    return false;
  }

  return true;
}

export function normalizeBusinessUrl(raw: string): {
  url: string | null;
  domain: string | null;
  error?: string;
} {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { url: null, domain: null, error: 'Enter your business website URL.' };
  }

  // Reject explicit non-http(s) schemes like javascript:, data:, file:, ftp:
  const schemeMatch = trimmed.match(/^([a-zA-Z][a-zA-Z0-9+.-]*):/);
  if (schemeMatch) {
    const scheme = schemeMatch[1].toLowerCase();
    if (scheme !== 'http' && scheme !== 'https') {
      return {
        url: null,
        domain: null,
        error: 'Use a standard http:// or https:// website URL.',
      };
    }
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return {
      url: null,
      domain: null,
      error: 'Enter a valid domain such as https://example.com.',
    };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return {
      url: null,
      domain: null,
      error: 'Use a standard http:// or https:// website URL.',
    };
  }

  if (parsed.username || parsed.password) {
    return {
      url: null,
      domain: null,
      error: 'Remove embedded credentials from the URL.',
    };
  }

  if (!isSafePublicHostname(parsed.hostname)) {
    return {
      url: null,
      domain: null,
      error: 'Enter a publicly accessible business domain.',
    };
  }

  // Strip fragment and trailing whitespace
  parsed.hash = '';
  const domain = parsed.hostname.toLowerCase().replace(/^www\./, '');
  return {
    url: parsed.toString(),
    domain,
  };
}

export function validateIntakeForm(name: string, url: string): IntakeValidationResult {
  const errors: { name?: string; url?: string } = {};
  const normalizedName = name.trim().replace(/\s+/g, ' ');

  if (!normalizedName) {
    errors.name = 'Enter your name to prepare the report cover.';
  } else if (normalizedName.length < 2) {
    errors.name = 'Name must be at least 2 characters.';
  } else if (normalizedName.length > 100) {
    errors.name = 'Name must be 100 characters or fewer.';
  }

  const urlResult = normalizeBusinessUrl(url);
  if (!urlResult.url || !urlResult.domain) {
    errors.url = urlResult.error || 'Enter a valid public website URL.';
  }

  if (errors.name || errors.url) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    normalizedName,
    normalizedUrl: urlResult.url!,
    domain: urlResult.domain!,
  };
}

export function sanitizeExternalHref(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    if (!isSafePublicHostname(parsed.hostname)) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function slugifyFilename(value: string): string {
  const cleaned = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return cleaned || 'strategic-business-plan';
}

export function formatDomainDisplay(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return url.trim();
  }
}
