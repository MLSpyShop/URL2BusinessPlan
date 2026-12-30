import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isSafePublicHostname,
  normalizeBusinessUrl,
  sanitizeExternalHref,
  slugifyFilename,
  validateIntakeForm,
} from './validation';

test('normalizeBusinessUrl adds https:// to bare domains', () => {
  const result = normalizeBusinessUrl('stripe.com');
  assert.equal(result.url, 'https://stripe.com/');
  assert.equal(result.domain, 'stripe.com');
  assert.equal(result.error, undefined);
});

test('normalizeBusinessUrl strips www. prefix for domain display', () => {
  const result = normalizeBusinessUrl('https://www.linear.app/features#pricing');
  assert.equal(result.url, 'https://www.linear.app/features');
  assert.equal(result.domain, 'linear.app');
});

test('normalizeBusinessUrl rejects unsafe schemes', () => {
  assert.equal(normalizeBusinessUrl('javascript:alert(1)').url, null);
  assert.equal(normalizeBusinessUrl('data:text/html,<script>alert(1)</script>').url, null);
  assert.equal(normalizeBusinessUrl('file:///etc/passwd').url, null);
});

test('isSafePublicHostname blocks loopback, private, and cloud metadata addresses', () => {
  assert.equal(isSafePublicHostname('localhost'), false);
  assert.equal(isSafePublicHostname('127.0.0.1'), false);
  assert.equal(isSafePublicHostname('169.254.169.254'), false);
  assert.equal(isSafePublicHostname('10.0.0.5'), false);
  assert.equal(isSafePublicHostname('172.16.10.2'), false);
  assert.equal(isSafePublicHostname('192.168.1.1'), false);
  assert.equal(isSafePublicHostname('metadata.google.internal'), false);
  assert.equal(isSafePublicHostname('[::1]'), false);
  assert.equal(isSafePublicHostname('acme-corp.internal'), false);
  assert.equal(isSafePublicHostname('example.com'), true);
  assert.equal(isSafePublicHostname('docs.stripe.com'), true);
});

test('validateIntakeForm rejects empty inputs and accepts valid name + url', () => {
  const empty = validateIntakeForm('', '');
  assert.equal(empty.valid, false);
  assert.ok(empty.errors.name);
  assert.ok(empty.errors.url);

  const ok = validateIntakeForm('  Marie   Landry ', 'stripe.com');
  assert.equal(ok.valid, true);
  assert.equal(ok.normalizedName, 'Marie Landry');
  assert.equal(ok.normalizedUrl, 'https://stripe.com/');
  assert.equal(ok.domain, 'stripe.com');
});

test('sanitizeExternalHref blocks unsafe URLs and internal hosts', () => {
  assert.equal(sanitizeExternalHref('javascript:void(0)'), null);
  assert.equal(sanitizeExternalHref('http://127.0.0.1:8080/admin'), null);
  assert.equal(sanitizeExternalHref('https://www.mckinsey.com/featured-insights'), 'https://www.mckinsey.com/featured-insights');
});

test('slugifyFilename returns clean lowercase hyphenated slug', () => {
  assert.equal(slugifyFilename('Stripe Inc. — 2027 Strategic Plan!'), 'stripe-inc-2027-strategic-plan');
  assert.equal(slugifyFilename('!!!'), 'strategic-business-plan');
});
