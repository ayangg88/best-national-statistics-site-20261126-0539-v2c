import { indicators, years, provinces, valuesFor, averageAt, formatValue, sourceLabel } from './data.js';

const n = value => Number.isFinite(value) ? value : 0;

export function trendChart(province, key = 'population') {
  const values = years.map(year => valuesFor(province,year)[key]);
  const min = Math.min(...values), max = Math.max(...values);
  const range = max - min || 1;
  const points = values.map((value,index) => `${38 + index*42},${83 - ((value-min)/range)*53}`).join(' ');
  const circles = values.map((value,index) => `<circle cx="${38+index*42}" cy="${83-((value-min)/range)*53}" r="3.1"><title>${years[index]}: ${formatValue(key,value)}</title></circle>`).join('');
  return `<svg class="trend-chart" viewBox="0 0 280 112" role="img" aria-label="${indicators[key].label} trend from 2019 to 2024">`+
    `<path class="chart-axis" d="M24 86H270M24 29H270"/><polyline class="trend-line" points="${points}"/>${circles}`+
    years.map((year,index)=>`<text x="${38+index*42}" y="103">${String(year).slice(2)}</text>`).join('')+`</svg>`;
}

export function comparisonChart(a, b, selectedYear = 2024) {
  const metrics = ['population','grdp','poverty','unemployment','hdi','life'];
  const rows = metrics.map((key,index) => {
    const av = valuesFor(a,selectedYear)[key], bv = valuesFor(b,selectedYear)[key];
    const max = Math.max(av,bv) || 1;
    const aw = 126 * av / max, bw = 126 * bv / max;
    const higherWins = ['poverty','unemployment'].includes(key) ? av < bv : av > bv;
    const winner = av === bv ? 'Even' : higherWins ? a.name : b.name;
    const y = 45 + index*70;
    return `<text class="compare-label" x="12" y="${y}">${indicators[key].short}</text>
      <text class="compare-value" x="164" y="${y}">${formatValue(key,av)}</text><text class="compare-value" x="454" y="${y}">${formatValue(key,bv)}</text>
      <rect x="164" y="${y+8}" width="126" height="12" rx="6" fill="#edf0e9"/><rect x="164" y="${y+8}" width="${aw}" height="12" rx="6" fill="#24775f"/>
      <rect x="454" y="${y+8}" width="126" height="12" rx="6" fill="#edf0e9"/><rect x="454" y="${y+8}" width="${bw}" height="12" rx="6" fill="#d59a45"/>
      <text class="winner-label" x="620" y="${y+15}">${winner === 'Even' ? winner : `${winner} leads`}</text>`;
  }).join('');
  return `<svg class="comparison-chart" viewBox="0 0 780 450" role="img" aria-label="Six indicator comparison for ${a.name} and ${b.name}">${rows}</svg>`;
}

export function explorerChart(key, region, selectedYear) {
  const values = years.map(year => averageAt(region,key,year));
  const low = Math.min(...values), high = Math.max(...values), range = high-low || 1;
  const points = values.map((value,index)=>`${94+index*133},${231-((value-low)/range)*152}`).join(' ');
  const bars = values.map((value,index)=>{
    const height = 28 + ((value-low)/range)*100;
    return `<rect class="explorer-bar${years[index]===selectedYear?' current':''}" x="${66+index*133}" y="${231-height}" width="56" height="${height}" rx="7"><title>${years[index]} · ${formatValue(key,value)}</title></rect>`;
  }).join('');
  const dots = values.map((value,index)=>`<circle cx="${94+index*133}" cy="${231-((value-low)/range)*152}" r="5"><title>${years[index]}: ${formatValue(key,value)}</title></circle>`).join('');
  const labels = years.map((year,index)=>`<text class="chart-year" x="${94+index*133}" y="258">${year}</text>`).join('');
  const guides = [0,1,2,3].map(index=>`<path class="chart-axis" d="M46 ${54+index*56}H870"/>`).join('');
  return `<svg class="explorer-chart" viewBox="0 0 920 280" role="img" aria-label="${indicators[key].label} across ${region}, 2019 to 2024">${guides}<g class="chart-bars">${bars}</g><polyline class="explorer-line" points="${points}"/><g class="explorer-dots">${dots}</g>${labels}</svg>`;
}

export function detailMetrics(province, year) {
  const values = valuesFor(province,year);
  return ['population','grdp','poverty','unemployment','hdi','life'].map(key=>`<div class="detail-metric"><span><span class="metric-label">${indicators[key].short}</span><small class="metric-source">${sourceLabel(key,year)}</small></span><b>${formatValue(key,values[key])}</b></div>`).join('');
}

export function provinceTone(key) { return indicators[key]?.color || '#24775f'; }
