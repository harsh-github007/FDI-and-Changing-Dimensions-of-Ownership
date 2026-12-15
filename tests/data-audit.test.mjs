// Reconcile the saved tables, dashboard calculations and survey report offline.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseCSV, summary, likert } from '../assets/data.js';

const read = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8');
const load = name => parseCSV(read('data/' + name + '.csv'));
const sum = values => values.reduce((a, b) => a + b, 0);
const near = (a, b) => assert.ok(Number.isFinite(a) && Math.abs(a - b) < 1e-12, `${a} vs ${b}`);
const years = load('fdi_inflows_by_year');
const net = load('net_fdi');

function unique(rows, key) {
  const values = rows.map(key);
  assert.ok(values.every(v => typeof v === 'string' && v.trim() === v && v));
  assert.equal(new Set(values).size, rows.length);
}

test('annual coverage, units, equity and displayed totals agree with the fiscal records', () => {
  const periods = Array.from({ length: 26 }, (_, i) => (2000 + i) + '-' + String(i + 1).padStart(2, '0'));
  assert.deepEqual(years.map(y => y.fiscal_year), periods);
  const totals = years.map(y => y.total_fdi_inflow_usd_mn);
  const equity = years.map(y => y.equity_inflow_usd_mn);
  for (const [i, value] of totals.entries()) {
    assert.ok(Number.isSafeInteger(value) && Number.isSafeInteger(equity[i]));
    assert.ok(equity[i] > 0 && equity[i] <= value, periods[i]);
  }
  assert.equal(sum(totals), 1166752);
  assert.equal(sum(equity), 787853);
  const shown = summary({ years, net });
  near(shown.cumulative, sum(totals) / 1e6);
  near(shown.total, totals.at(-1) / 1000);
  near(shown.equity, equity.at(-1) / 1000);
  near(shown.growth, (totals.at(-1) - totals.at(-2)) / totals.at(-2));
  assert.equal(shown.record, Math.max(...totals) === totals.at(-1));
});

test('net amounts retain rounding differences and gross series retain their separate vintages', () => {
  assert.deepEqual(net.map(r => r.fiscal_year), years.slice(-4).map(r => r.fiscal_year));
  // In USD million, annual table less gross from the separate net table.
  // A 55 million difference cannot be explained by rounding to 0.1 billion alone.
  const grossGaps = [55, -21, 15, 40];
  // Reported net less arithmetic net. The final row remains unreconciled.
  const netResiduals = [0, 0, 100, -200];
  for (const [i, row] of net.entries()) {
    const amounts = [row.gross_inflow_usd_bn, row.repatriation_usd_bn, row.outward_fdi_usd_bn, row.net_fdi_usd_bn];
    assert.ok(amounts.every(v => Number.isFinite(v) && Number.isInteger(v * 10)));
    const [gross, sold, outward, balance] = amounts.map(v => Math.round(v * 1000));
    assert.equal(years.at(i - 4).total_fdi_inflow_usd_mn - gross, grossGaps[i]);
    assert.equal(balance - (gross - sold - outward), netResiduals[i]);
  }
  const s = summary({ years, net });
  near(s.net, 7.7);
  near(s.netShare, 77 / 948);
  near(s.repatriationShare, 536 / 948);
});

test('country and sector shares admit one common cumulative denominator after rounding', () => {
  let lower = 0, upper = Infinity;
  for (const key of ['country', 'sector']) {
    const rows = load(key === 'country' ? 'top_countries' : 'top_sectors');
    assert.equal(rows.length, 10);
    unique(rows, r => r[key]);
    let previous = Infinity;
    for (const row of rows) {
      const amount = row.cumulative_equity_usd_mn_apr2000_jun2025;
      const pct = row.share_pct;
      assert.ok(Number.isSafeInteger(amount) && amount > 0 && amount <= previous);
      assert.ok(Number.isFinite(pct) && pct > 0.005 && pct < 100);
      previous = amount;
      // Solve pct ± 0.005 = 100 × amount / total for the possible totals.
      lower = Math.max(lower, 100 * amount / (pct + 0.005));
      upper = Math.min(upper, 100 * amount / (pct - 0.005));
      assert.equal(row.fy2024_25_usd_mn === '', row.fy2025_26_usd_mn === '');
    }
    assert.ok(sum(rows.map(r => r.share_pct)) < 100);
    for (const [field, year] of [['fy2024_25_usd_mn', -2], ['fy2025_26_usd_mn', -1]]) {
      const observed = rows.map(r => r[field]).filter(x => x !== '');
      assert.equal(observed.length, 5);
      assert.ok(observed.every(v => Number.isSafeInteger(v) && v > 0));
      assert.ok(sum(observed) < years.at(year).equity_inflow_usd_mn);
    }
  }
  assert.ok(lower < upper, 'no common denominator fits both top-ten tables');
  // June 2025 falls between the March 2025 and March 2026 year ends.
  const equity = years.map(r => r.equity_inflow_usd_mn);
  assert.ok(sum(equity.slice(0, -1)) < lower && upper < sum(equity));
});

test('policy ledger has distinct sector entries and ordered changes', () => {
  const caps = load('sector_caps');
  unique(caps, r => r.sector);
  for (const r of caps) {
    assert.ok(r.route.trim() && r.group.trim());
    assert.ok(Number.isFinite(r.cap_pct) && r.cap_pct >= 0 && r.cap_pct <= 100);
    assert.equal(r.cap_pct === 0, r.route === 'Prohibited', r.sector);
  }
  const ledger = load('policy_timeline');
  unique(ledger, r => [r.year, r.sector, r.change].join('|'));
  assert.equal(ledger[0].year, 1991);
  assert.equal(ledger.at(-1).year, 2026);
  for (const [i, r] of ledger.entries()) {
    assert.ok(Number.isInteger(r.year) && r.sector.trim() && r.change.trim());
    if (i) assert.ok(ledger[i - 1].year <= r.year);
  }
});

// Exact two-sided sign probability under equal support and opposition.
function exactP(a, d) {
  const n = a + d;
  let term = 2 ** (-n), total = term;
  for (let j = 1; j <= Math.min(a, d); j++) {
    term *= (n - j + 1) / j;
    total += term;
  }
  return Math.min(1, 2 * total);
}
const formatP = p => p < 0.001 ? '< 0.001' : p.toFixed(3);

test('all 14 survey distributions reproduce the chart and adjusted sign tests', () => {
  const items = parseCSV(read('survey/survey_counts.csv'));
  const report = read('survey/results.md').split(/\r?\n/)
    .filter(line => /^\| Q\d+ \|/.test(line) && line.split('|').length === 11);
  assert.equal(report.length, 14);
  assert.equal(items.length, 14);
  unique(items, r => r.statement);
  const tests = items.map((row, i) => {
    assert.equal(row.id, 'Q' + (i + 1));
    const bins = [row.strongly_disagree, row.disagree, row.neutral, row.agree, row.strongly_agree];
    assert.ok(bins.every(n => Number.isSafeInteger(n) && n >= 0));
    assert.equal(sum(bins), 100);
    const a = bins[3] + bins[4], d = bins[0] + bins[1];
    const mean = sum(bins.map((n, j) => n * (j + 1))) / 100;
    assert.deepEqual(likert(row), { n: 100, agree: a / 100, disagree: d / 100, neutral: bins[2] / 100 });
    const cells = report[i].split('|').slice(1, -1).map(x => x.trim());
    assert.deepEqual(cells.slice(0, 4), [row.id, row.statement, row.theme, a + '%']);
    assert.equal(cells[5], d + '%');
    assert.equal(cells[6], mean.toFixed(2));
    return { cells, p: exactP(a, d) };
  });
  tests.sort((a, b) => a.p - b.p);
  let adjusted = 0;
  for (const [rank, { p, cells }] of tests.entries()) {
    adjusted = Math.min(1, Math.max(adjusted, p * (tests.length - rank)));
    assert.equal(cells[7], formatP(p));
    assert.equal(cells[8], formatP(adjusted));
  }
});
