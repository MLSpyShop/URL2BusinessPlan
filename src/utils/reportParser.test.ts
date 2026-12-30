import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countReportWords,
  deduplicateSources,
  escapeHtml,
  estimateReportPages,
  extractJsonFromModelOutput,
  normalizeReportData,
} from './reportParser';

test('extractJsonFromModelOutput parses fenced JSON with trailing commas', () => {
  const raw = `Here is the research synthesis:\n\`\`\`json\n{"businessName": "Northstar", "score": 9,}\n\`\`\`\nDone.`;
  const parsed = extractJsonFromModelOutput(raw);
  assert.deepEqual(parsed, { businessName: 'Northstar', score: 9 });
});

test('extractJsonFromModelOutput handles bare prose around JSON', () => {
  const raw = 'Intro text {"reportTitle": "Growth Monograph"} trailing notes';
  const parsed = extractJsonFromModelOutput(raw);
  assert.deepEqual(parsed, { reportTitle: 'Growth Monograph' });
});

test('extractJsonFromModelOutput returns null on invalid input', () => {
  assert.equal(extractJsonFromModelOutput('No JSON anywhere'), null);
});

test('escapeHtml neutralizes HTML injection characters', () => {
  assert.equal(
    escapeHtml(`<script>alert("x&y'z")</script>`),
    '&lt;script&gt;alert(&quot;x&amp;y&#39;z&quot;)&lt;/script&gt;',
  );
});

test('deduplicateSources drops duplicates and unsafe schemes', () => {
  const sources = deduplicateSources([
    { id: '1', title: 'Site', url: 'https://example.com/', domain: 'example.com', category: 'Primary Site' },
    { id: '2', title: 'Dup', url: 'https://example.com', domain: 'example.com', category: 'Industry Analysis' },
    { id: '3', title: 'Bad', url: 'javascript:alert(1)', domain: 'bad', category: 'Market Data' },
    { id: '4', title: 'Local', url: 'http://127.0.0.1/secret', domain: '127.0.0.1', category: 'Market Data' },
  ]);
  assert.equal(sources.length, 1);
  assert.equal(sources[0].id, 'S1');
});

test('normalizeReportData populates defaults and clamps scores cleanly', () => {
  const report = normalizeReportData(
    {
      businessName: 'Meridian Robotics',
      executiveSummary: {
        leadParagraph: 'A focused leader in warehouse automation.',
        headlineMetrics: [{ label: 'CAGR', value: '18%', context: 'Global market' }],
      },
      competitiveLandscape: {
        competitors: [{ name: 'Alpha', positionX: 150, positionY: -20, marketSharePct: 120 }],
      },
    },
    {
      preparedFor: 'Elena Vance',
      businessUrl: 'https://meridianrobotics.io/',
      sources: [],
    },
  );
  assert.equal(report.businessName, 'Meridian Robotics');
  assert.equal(report.competitiveLandscape.competitors[0].positionX, 95);
  assert.equal(report.competitiveLandscape.competitors[0].positionY, 5);
  assert.equal(report.competitiveLandscape.competitors[0].marketSharePct, 100);
  assert.equal(report.sources[0].url, 'https://meridianrobotics.io/');
  assert.ok(countReportWords(report) > 10);
  assert.ok(estimateReportPages(report) >= 10);
});
