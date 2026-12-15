// Historical flows use USD million in the annual table and USD billion in
// the separate net-flow table. Never splice values across source vintages.
const series = {total: 'total_fdi_inflow_usd_mn', equity: 'equity_inflow_usd_mn'};

function fiscalStart(label) {
  const match = /^(\d{4})-(\d{2})$/.exec(label);
  if (!match || (+match[1] + 1) % 100 !== +match[2]) {
    throw new RangeError('Invalid fiscal year');
  }
  return +match[1];
}

/**
 * start and end are zero-based inclusive indices. Positive levels and
 * consecutive fiscal years are required. Returns rates in percentage units.
 * Each sensitivity window shifts each endpoint by at most one year. The
 * resulting envelope is deterministic. It is not a confidence interval.
 */
export function growth({years}, start=0, end=years.length-1, key='total') {
  if (!Object.hasOwn(series, key) || !Number.isInteger(start) || !Number.isInteger(end) ||
      start < 0 || end <= start || end >= years.length) {
    throw new RangeError('Select an annual series and at least two consecutive years');
  }
  const labels = years.map(r => r.fiscal_year);
  const levels = years.map(row => row[series[key]]);
  const first = fiscalStart(labels[0]);
  for (const [i, x] of levels.entries()) {
    if (!Number.isFinite(x) || x <= 0 || fiscalStart(labels[i]) !== first+i) {
      throw new RangeError('Expected consecutive, positive, complete observations');
    }
  }
  const cagr = (a, b) => 100 * Math.expm1(Math.log(levels[b]/levels[a]) / (b-a));
  const windows = [];
  for (let a = Math.max(0, start-1); a <= start+1; a++) {
    for (let b = Math.max(a+1, end-1); b <= Math.min(years.length-1, end+1); b++) {
      windows.push({start: labels[a], end: labels[b], cagr: cagr(a, b)});
    }
  }
  const values = windows.map(w => w.cagr);
  const changes = [];
  for (let i = start+1; i <= end; i++) {
    changes.push({year: labels[i], change: 100*(levels[i]/levels[i-1]-1)});
  }
  const n = changes.length;
  const mean = changes.reduce((a, r) => a + r.change, 0)/n;
  const volatility = n > 1 ?
    Math.sqrt(changes.reduce((a, r) => a + (r.change-mean)**2, 0)/(n-1)) : null;
  return {cagr: cagr(start, end), volatility, low: Math.min(...values), high: Math.max(...values),
    changes, windows};
}

/**
 * HHI in percentage-squared units, conditional on the reported cumulative
 * shares as printed. These are geographic or industry shares, not firms.
 * An unknown residual split arbitrarily finely contributes almost zero to
 * HHI. For a genuine top list, each unreported share is at most its smallest
 * entry. Convexity places as much residual mass as possible at this cap,
 * with one remainder. Pooling it all is only a diagnostic, often infeasible.
 */
export function concentration(rows) {
  const shares = rows.map(r => r.share_pct);
  if (shares.length < 3 || shares.some(x => !Number.isFinite(x) || x <= 0 || x > 100)) {
    throw new RangeError('Use three or more positive percentage shares');
  }
  shares.sort((a, b) => b-a);
  const sum = xs => xs.reduce((a, b) => a+b, 0);
  const coverage = sum(shares);
  if (coverage > 100 + 1e-10) throw new RangeError('Shares exceed 100%');
  const remaining = Math.max(0, 100-coverage);
  const cap = shares.at(-1);
  const full = Math.floor(remaining/cap);
  const residual = remaining-full*cap;
  const low = sum(shares.map(x => x*x));
  const high = low + full*cap*cap + residual*residual;
  return {coverage, remaining, top3: sum(shares.slice(0, 3)), low, high,
    pooled: low + remaining*remaining, effectiveLow: 10000/high, effectiveHigh: 10000/low};
}

/**
 * Components and published net are rounded separately to $0.1 billion.
 * The implied net interval adds three half-units in the worst direction.
 * Test its intersection with the published net's own half-unit interval.
 * At the boundary all four rounding errors must attain a tie simultaneously.
 * Distinguish this limiting case from overlap with positive width.
 */
export function bridge({net}) {
  const tenth = x => Math.round(10*x);
  const seen = new Set();
  return net.map(({fiscal_year: year, gross_inflow_usd_bn: gross,
    repatriation_usd_bn: repatriation, outward_fdi_usd_bn: outward, net_fdi_usd_bn: reported}) => {
    fiscalStart(year);
    if (seen.has(year)) throw new RangeError('Duplicate net-flow year');
    seen.add(year);
    const amounts = [gross, repatriation, outward, reported];
    if (amounts.some(x => !Number.isFinite(x) || Math.abs(tenth(x)/10 - x) > 1e-10)) {
      throw new RangeError('Expected net-flow entries reported to tenths of a billion');
    }
    const impliedTenths = tenth(gross) - tenth(repatriation) - tenth(outward);
    const gapTenths = tenth(reported) - impliedTenths;
    return {year, gross, repatriation, outward, reported, implied: impliedTenths/10,
      gap: gapTenths/10, low: (10*impliedTenths-15)/100, high: (10*impliedTenths+15)/100,
      status: Math.abs(gapTenths) < 2 ? 'interior' : Math.abs(gapTenths) === 2 ? 'boundary' : 'outside',
      consistent: Math.abs(gapTenths) < 2};
  });
}
