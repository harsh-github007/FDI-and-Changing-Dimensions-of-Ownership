import {byId, num, signed, stats, grid, download} from './study.js';
import {growth, concentration, bridge} from './robustness.js';

const choice=(id,label,options)=>`<label>${label}<select id="${id}">${options.map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label>`;
const pct=n=>num(n)+'%';
const integer=n=>n.toLocaleString('en-US');
function trace(rows){
  const max=5*Math.ceil(Math.max(1,...rows.map(v=>Math.abs(v.change)))/5);
  return `<div class="annual"><div class="ylabels"><span>+${max}%</span><span>0</span><span>−${max}%</span></div><div class="trend">${rows.map(({year,change})=>{
    const height=50*Math.abs(change)/max;
    return `<button type="button" data-label="FY ${year} · ${signed(change)}%" aria-label="FY ${year} change ${signed(change)}%">
      <i style="height:${height}%;top:${change>=0?50-height:50}%;background:var(--${change<0?'accent2':'green2'})"></i></button>`;
  }).join('')}</div></div>`;
}

export function mountStudy(d){
  const filters=byId('fdiFilters'), body=byId('fdiAnalysis'), save=byId('fdiCSV');
  const list=d.years.map((y,i)=>[i,y.fiscal_year]);
  function drawGrowth(){
    const start=+byId('fromYear').value, end=+byId('toYear').value, key=byId('basis').value;
    for(const opt of byId('fromYear').options) opt.disabled=+opt.value>=end;
    for(const opt of byId('toYear').options) opt.disabled=+opt.value<=start;
    const result=growth(d,start,end,key);
    body.innerHTML=stats([
      ['Compound annual growth',pct(result.cagr),end-start===1?'One annual change':(end-start)+' annual changes'],
      ['Endpoint range',num(result.low)+' to '+pct(result.high),'Move either endpoint by up to one year'],
      ['Annual volatility',result.volatility===null?'—':num(result.volatility)+' pp','Sample SD of year-on-year changes']
    ])+`<div class="columns">
      <div><h3>Annual growth in ${key==='total'?'total':'equity'} inflows</h3>
      <div class="fine" id="reading" aria-live="polite">Select a bar to read the annual change.</div>
      ${trace(result.changes)}
      <div class="lineup timeaxis"><small>FY ${result.changes[0].year}</small>${result.changes.length>1?`<small>FY ${result.changes.at(-1).year}</small>`:''}</div></div>
      <aside class="panelnote"><h3>Which years matter?</h3><p>The study uses the original annual series. Growth changes when a sharp rise or fall sits at either end of the period.</p>
      <p>Across ${result.windows.length} nearby windows, the spread is <b>${num(result.high-result.low)} percentage points</b>. This range measures sensitivity to the choice of years.</p></aside></div>
      <details><summary>Compare nearby periods</summary>
      ${grid(['First year','Last year','Annualised growth'],result.windows.map(w=>[w.start,w.end,pct(w.cagr)]),'Alternative growth periods',result.windows.findIndex(w=>w.start===list[start][1]&&w.end===list[end][1]))}</details>`;
    body.querySelectorAll('[data-label]').forEach(b=>{
      b.onclick=b.onfocus=b.onpointerenter=()=>{byId('reading').textContent=b.dataset.label;};
    });
    download(save,'fdi-growth',[
      ['Series','Period','Start','End','Annualised growth (%)'],
      ...result.windows.map(w=>[key,w.start===list[start][1]&&w.end===list[end][1]?'Selected':'Alternative',w.start,w.end,w.cagr]),
      ...result.changes.map((r,i)=>[key,'Year on year',list[start+i][1],r.year,r.change])
    ]);
  }
  function revisions(){
    const first=d.revisions[0], last=d.revisions.at(-1);
    const rows=d.revisions.map(r=>{
      const implied=r.gross_usd_mn-r.repatriation_usd_mn-r.outward_usd_mn;
      return [r.release,r.gross_usd_mn,r.repatriation_usd_mn,r.outward_usd_mn,implied,r.net_usd_mn,r.net_usd_mn-implied];
    });
    const header=['Bulletin','Gross','Repatriation','Outward','Calculated net','Published net','Residual'];
    const historical=bridge(d);
    const oldHead=['Fiscal year','Gross','Repatriation','Outward','Calculated net','Recorded net','Residual'];
    const old=historical.map(r=>[r.year,r.gross,r.repatriation,r.outward,r.implied,r.reported,r.gap]);
    const delta=last.net_usd_mn-first.net_usd_mn;
    body.innerHTML=stats([['August 2026','$'+integer(first.net_usd_mn)+'m','Published net FDI'],
      ['November 2026','$'+integer(last.net_usd_mn)+'m','Published net FDI'],
      ['Revision','+$'+integer(delta)+'m','Same fiscal year · 2025–26']])+
      `<h3>One reporting period, two RBI releases</h3>
      <p class="fine">USD millions. Calculated net equals gross inflows less repatriation and outward FDI. The residual is published net minus calculated net.</p>
      ${grid(header,rows.map(([release,...r],i)=>[`<a href="${d.revisions[i].source}" target="_blank" rel="noopener">${release} ↗</a>`,...r.map(integer)]),'Matched releases')}
      <p class="call">The original study combined values from different releases. Its FY 2025–26 inputs imply $7.9 billion against a recorded $7.7 billion. The matched figures above differ by just $1 million within each release.</p>
      <details><summary>Reconcile the original study in USD billions</summary>${grid(oldHead,old,'Historical net flows')}</details>`;
    download(save,'fdi-reconciliation',[['USD million',...header,'Source'],
      ...rows.map((r,i)=>['Matched release',...r,d.revisions[i].source]),
      ...old.map(([year,...r])=>['Archived FY',year,...r.map(x=>Math.round(x*1000)),'data/net_fdi.csv'])]);
  }
  function ranks(){
    const key=byId('rankBy').value;
    const items=d[key], name=key==='countries'?'country':'sector';
    const r=concentration(items);
    const sorted=[...items].sort((a,b)=>b.share_pct-a.share_pct);
    body.innerHTML=stats([['Top three',pct(r.top3),'Share of recorded equity'],
      ['HHI bounds',num(r.low)+' – '+num(r.high),'Index on a 0–10,000 scale'],
      ['Unlisted share',pct(r.remaining),'Outside the top ten']])+
      `<div class="columns"><div><h3>Equity by ${name}</h3><p class="fine">April 2000 to June 2025 · share of all equity</p>
      ${sorted.slice(0,5).map(v=>`<div class="barrow rankrow"><span>${v[name]}</span><div class="track"><i style="width:${100*v.share_pct/sorted[0].share_pct}%"></i></div><b>${pct(v.share_pct)}</b></div>`).join('')}</div>
      <aside class="panelnote"><h3>Why a range?</h3><p>The index sums squared percentage shares. Grouping all unlisted categories as one would give <b>${num(r.pooled)}</b> and overstate concentration.</p>
      <p>The upper bound limits each omitted share to the tenth largest. The lower limit lets the remaining share split across arbitrarily many small categories. Both treat published shares as exact.</p></aside></div>
      <p class="fine">The recorded country can be an intermediary. The index describes the distribution of flows by group. It does not measure company control.</p>`;
    download(save,'fdi-'+key,[[name,'Share (%)','HHI contribution','Top ten share (%)','Lower limit','Upper bound'],
      ...sorted.map(v=>[v[name],v.share_pct,v.share_pct**2,r.coverage,r.low,r.high])]);
  }
  function select(mode){
    for(const button of byId('fdiMode').children) button.setAttribute('aria-pressed',button.value===mode);
    filters.innerHTML='';
    filters.hidden=mode==='release';
    if(mode==='growth'){
      filters.innerHTML=choice('basis','Annual series',[['total','Total inflows'],['equity','Equity inflows']])+choice('fromYear','First fiscal year',list.slice(0,-1))+choice('toYear','Last fiscal year',list.slice(1));
      byId('toYear').value=list.length-1;
      filters.onchange=drawGrowth;drawGrowth();
    }else if(mode==='hhi'){
      filters.innerHTML=choice('rankBy','Group by',[['countries','Source countries'],['sectors','Sectors']]);
      filters.onchange=ranks;ranks();
    }else revisions();
  }
  byId('fdiMode').onclick=e=>{if(e.target.value)select(e.target.value);};
  select('growth');
}
