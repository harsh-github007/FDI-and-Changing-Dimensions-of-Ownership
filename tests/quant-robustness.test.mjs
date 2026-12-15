import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseCSV } from '../assets/data.js';
import { growth, concentration, bridge } from '../assets/robustness.js';

const near = (a, b) => assert.ok(Math.abs(a-b) < 1e-9, `${a} vs ${b}`);
const panel = levels => ({years: levels.map((x, i) => ({
  fiscal_year: `${2010+i}-${11+i}`, total_fdi_inflow_usd_mn: x,
  equity_inflow_usd_mn: levels[0]/2
}))});
const hhi = shares => concentration(shares.map(share_pct => ({share_pct})));

test('growth compounds over elapsed years and volatility uses sample divisor', () => {
  const data = panel([100, 125, 100]);
  const g = growth(data);
  near(g.cagr, 0);
  near(g.volatility, 45/Math.sqrt(2));
  near(g.low, -20);
  near(g.high, 25);
  near(growth(panel([10, 12, 14.4])).cagr, 20);
  assert.equal(growth(data, 1, 2).volatility, null);
  near(growth(data, 0, 2, 'equity').volatility, 0);
});

test('every published interval agrees with annual compounding and pairwise dispersion', () => {
  const file = new URL('../data/fdi_inflows_by_year.csv', import.meta.url);
  const years = parseCSV(readFileSync(file, 'utf8'));
  for (const [key, field] of [['total', 'total_fdi_inflow_usd_mn'], ['equity', 'equity_inflow_usd_mn']]) {
    const intervals = [];
    for (let a = 0; a < years.length - 1; a++) {
      let factor = 1;
      for (let b = a + 1; b < years.length; b++) {
        factor *= years[b][field] / years[b - 1][field];
        intervals.push({a, b, compounded: 100 * (factor ** (1 / (b - a)) - 1)});
      }
    }
    for (const {a, b, compounded} of intervals) {
      const g = growth({years}, a, b, key);
      near(g.cagr, compounded);
      const neighbors = intervals.filter(w => Math.max(Math.abs(w.a - a), Math.abs(w.b - b)) <= 1);
      assert.equal(g.windows.length, neighbors.length);
      near(g.low, Math.min(...neighbors.map(w => w.compounded)));
      near(g.high, Math.max(...neighbors.map(w => w.compounded)));

      // The sum of squared pair differences is n times the centered sum of squares.
      const levels = years.slice(a, b + 1).map(y => y[field]);
      const rates = levels.slice(1).map((x, i) => 100 * (x - levels[i]) / levels[i]);
      const n = rates.length;
      let squares = 0;
      for (let i = 0; i < n; i++) {
        near(g.changes[i].change, rates[i]);
        for (let j = 0; j < i; j++) squares += (rates[i] - rates[j]) ** 2;
      }
      if (n === 1) assert.equal(g.volatility, null);
      else near(g.volatility, Math.sqrt(squares / (n * (n - 1))));
    }
  }
});

test('candidate windows stay in range and omit zero-length windows', () => {
  const data = panel([100, 110, 121, 133.1, 146.41, 161.051]);
  assert.equal(growth(data, 1, 4).windows.length, 9);
  assert.equal(growth(data, 0, 5).windows.length, 4);
  for (const r of growth(data, 2, 3).windows) {
    assert.ok(r.start < r.end);
    near(r.cagr, 10);
  }
  assert.throws(() => growth(data, 0, 0), RangeError);
  assert.throws(() => growth(data, 1, 3, 'net'), RangeError);
  assert.throws(() => growth(panel([100, 0, 110])), RangeError);
  data.years[2].fiscal_year = '2013-14';
  assert.throws(() => growth(data), RangeError);
});

test('exact concentration when the list is complete', () => {
  const z = hhi([25, 25, 25, 25]);
  assert.deepEqual(z, {coverage:100, remaining:0, top3:75, low:2500,
    high:2500, pooled:2500, effectiveLow:4, effectiveHigh:4});
});

test('capped residual is the maximum over every integer partition', () => {
  const {low, high, pooled, remaining, effectiveLow, effectiveHigh} = hhi([7, 40, 36]);
  function maximum(amount, cap) {
    if (!amount) return 0;
    let best = 0;
    for (let x=1; x<=Math.min(amount, cap); x++) {
      best = Math.max(best, x*x+maximum(amount-x, x));
    }
    return best;
  }
  assert.equal(remaining,17);
  assert.equal(high-low,maximum(remaining,7));
  assert.equal(pooled-low,17*17);
  assert.ok(high < pooled && effectiveHigh > effectiveLow);
  assert.throws(() => hhi([80, 20, 10]), RangeError);
  assert.throws(() => hhi([10, '', 2]), RangeError);
});

test('net flow reconciliation separates overlap, limiting ties and incompatible observations', () => {
  const row = x => ({fiscal_year:'2018-19', gross_inflow_usd_bn:10.5, repatriation_usd_bn:4.3,
    outward_fdi_usd_bn:7.2, net_fdi_usd_bn:x});
  const classify = x => bridge({net:[row(x)]})[0];
  for (const sign of [-1, 1]) {
    const a = classify(-1+sign*.1);
    assert.equal(a.implied, -1);
    assert.equal(a.low, -1.15);
    assert.equal(a.high, -.85);
    assert.equal(a.status, 'interior');
    assert.equal(a.consistent, true);
    const edge = classify(-1+sign*.2);
    assert.equal(edge.status, 'boundary');
    assert.equal(edge.consistent, false);
    assert.equal(classify(-1+sign*.3).status, 'outside');
  }
  assert.throws(() => classify(''), RangeError);
  assert.throws(() => classify(11.01), RangeError);
  assert.throws(() => bridge({net:[row(1),row(1)]}), RangeError);
});
