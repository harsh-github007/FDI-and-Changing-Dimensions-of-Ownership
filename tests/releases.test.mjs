import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseCSV} from '../assets/data.js';

test('each FY26 reconciliation uses a single RBI vintage in USD millions',()=>{
  const rows=parseCSV(readFileSync(new URL('../data/fdi_revisions.csv',import.meta.url),'utf8'));
  assert.deepEqual(rows.map(r=>[r.release,r.gross_usd_mn,r.repatriation_usd_mn,r.outward_usd_mn,r.net_usd_mn]),
    [['2026-08',94836,54044,33844,6947],['2026-11',97770,54077,36204,7488]]);
  for(const r of rows){
    assert.equal(r.fiscal_year,'2025-26');
    assert.equal(new URL(r.source).hostname,'www.rbi.org.in');
    assert.equal(r.net_usd_mn - (r.gross_usd_mn - r.repatriation_usd_mn - r.outward_usd_mn),-1);
  }
  assert.equal(rows[1].net_usd_mn-rows[0].net_usd_mn,541);
});
