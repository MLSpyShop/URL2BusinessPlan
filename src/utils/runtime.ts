/**
 * Runtime URL helpers supporting both root-origin hosting (local dev / Cloud Run)
 * and subpath static hosting (GitHub Pages project sites).
 */

export function resolveAssetUrl(assetPath: string): string {
  if (!assetPath) return '';
  if (/^(https?:|data:|blob:)/i.test(assetPath)) return assetPath;

  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  const normalizedPath = assetPath.replace(/^\/+/, '');
  return base ? `${base}/${normalizedPath}` : `./${normalizedPath}`;
}

export function apiUrl(endpoint: string): string {
  const configuredBase = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
  const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return configuredBase ? `${configuredBase}${normalizedEndpoint}` : normalizedEndpoint;
}

export function hasExternalApiConfigured(): boolean {
  return Boolean((import.meta.env.VITE_API_BASE_URL || '').trim());
}
