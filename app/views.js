import { provinces, indicators, years, national, regions, valuesFor, formatValue, sourceLabel, regionProvinces } from './data.js';
import { mapMarkup, legendMarkup } from './map.js';
import { trendChart, comparisonChart, explorerChart, detailMetrics } from './charts.js';
import { currentRoute, navigationMarkup } from './router.js';

const provinceById = id => provinces.find(province => province.id === id) || provinces.find(province => province.name === 'Jawa Barat');
const options = (list, selected, value = item => item, label = item => item) => list.map(item => `<option value="${value(item)}" ${value(item)===selected?'selected':''}>${label(item)}</option>`).join('');
const yearOptions = selected => options(years,Number(selected),year=>year,year=>String(year));
const indicatorOptions = selected => options(Object.entries(indicators).filter(([key])=>key!=='life'),selected,entry=>entry[0],entry=>entry[1].label);
const provinceOptions = selected => options(provinces,selected,province=>province.id,province=>province.name);
const regionOptions = selected => options(regions,selected,region=>region,region=>region);

function header(route) {
  return `<header class="topbar shell"><a class="brand" href="#/" aria-label="NusaData Atlas home"><span class="brand-mark"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 6.5 9 4l6 2 5-2v13.5L15 20l-6-2-5 2V6.5Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="m9 4 .2 14M15 6v14M5 14l3-2 3 1 3-3 4 1 2-2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg></span><span>NusaData Atlas<small>Indonesia, mapped in numbers</small></span></a><nav class="nav" aria-label="Main navigation">${navigationMarkup(route)}</nav></header>`;
}

function footer() {
  return `<footer class="page-footer"><span>Rounded provincial series · 2019–2024</span><span>Made to explore Indonesia <a href="#/about">Sources & methods ↗</a></span></footer>`;
}

function nationalAt(key, year) {
  const elapsed = 2024-year;
  if (key==='population') return `${(281.6/Math.pow(1.010,elapsed)).toFixed(1)}m`;
  if (key==='poverty') return `${(8.6+elapsed*.23).toFixed(1)}%`;
  if (key==='hdi') return (75.0-elapsed*.25).toFixed(1);
  return `${(4.9+elapsed*.08+(year===2020?1.2:0)).toFixed(1)}%`;
}

function kpiCards(year) {
  const cards = [
    ['Population',nationalAt('population',year),year===2024?'BPS · 2024':'Atlas estimate · '+year,'national population'],
    ['Poverty rate',nationalAt('poverty',year),year===2024?'BPS · Sep 2024':'Atlas estimate · '+year,'national poverty rate'],
    ['Human development',nationalAt('hdi',year),year===2024?'BPS · 2024':'Atlas estimate · '+year,'national HDI'],
    ['Unemployment',nationalAt('unemployment',year),year===2024?'BPS · Aug 2024':'Atlas estimate · '+year,'national unemployment rate']
  ];
  return cards.map(([label,value,source,aria])=>`<div class="kpi-card"><div class="kpi-label">${label}<i>${year}</i></div><div class="kpi-value" aria-label="${aria}">${value}</div><div class="kpi-source">${source} · rounded</div></div>`).join('');
}

function atlasPage(state) {
  const province = provinceById(state.selected);
  const value = valuesFor(province,state.year)[state.indicator];
  return `<div class="page-heading"><div><div class="eyebrow">Indonesia · national atlas</div><h1>Explore the archipelago.</h1><p>Start with place. Choose a measure, move through time, and open any province to see its numbers.</p></div><div class="heading-note"><span class="live-dot"></span>38 provinces · ${state.year} view</div></div>
    <section class="kpi-strip" aria-label="National indicators">${kpiCards(state.year)}</section>
    <div class="atlas-grid"><section class="panel map-panel" aria-label="Interactive map and choropleth">
      <div class="panel-top"><div><div class="panel-title">Provincial landscape</div><div class="small-muted">Select a province to open its profile</div></div><div class="map-controls"><label class="sr-only" for="atlas-indicator">Map indicator</label><select id="atlas-indicator" class="select-control" data-bind="indicator">${indicatorOptions(state.indicator)}</select></div></div>
      <label class="year-control"><span>2019</span><input aria-label="Map year" type="range" min="2019" max="2024" step="1" value="${state.year}" data-bind="year"><span class="year-chip">${state.year}</span><span>2024</span></label>
      ${mapMarkup({indicator:state.indicator,year:state.year,selected:state.selected})}
      <div class="map-legend"><span class="legend-title">${indicators[state.indicator].short} · ${state.year}</span>${legendMarkup(state.indicator,state.year)}</div>
      <div class="map-tooltip" role="status"></div>
    </section><aside class="panel detail-panel" aria-label="Selected province profile">
      <div class="detail-head"><div><div class="detail-kicker">Province profile · ${state.year}</div><h2 class="detail-name">${province.name}</h2><div class="detail-region">${province.region} · Indonesia</div></div><span class="province-badge">${province.id.toUpperCase()}</span></div>
      <div class="detail-metrics">${detailMetrics(province,state.year)}</div>
      <div class="chart-heading"><b>${indicators[state.indicator].short} trend</b><span>2019 — 2024</span></div>${trendChart(province,state.indicator)}
      <div class="detail-source">Selected measure: ${sourceLabel(state.indicator,state.year)} · figures rounded</div>
    </aside></div>${footer()}`;
}

function comparePage(state) {
  const a=provinceById(state.compareA), b=provinceById(state.compareB);
  const scoreKeys=['population','grdp','poverty','unemployment','hdi','life'];
  const leadCount=scoreKeys.filter(key=>{
    const av=valuesFor(a,state.year)[key],bv=valuesFor(b,state.year)[key];
    return key==='poverty'||key==='unemployment'?av<bv:av>bv;
  }).length;
  const comparisonLead=leadCount===scoreKeys.length?'Both provinces are even':`${leadCount===0?b.name:a.name} leads ${Math.max(leadCount,scoreKeys.length-leadCount)} of 6 measures`;
  return `<div class="page-heading compare-heading"><div><div class="eyebrow">Regional comparison · ${state.year}</div><h1>Two places, side by side.</h1><p>Compare six indicators at the same scale. The map is also a picker: click a province to add it to the pair.</p></div><div class="heading-note"><span class="live-dot"></span>2019–2024 series</div></div>
    <div class="compare-controls"><div class="panel compare-select"><label for="compare-a">Province A · green</label><select id="compare-a" data-bind="compareA">${provinceOptions(state.compareA)}</select></div><div class="versus">VS</div><div class="panel compare-select"><label for="compare-b">Province B · amber</label><select id="compare-b" data-bind="compareB">${provinceOptions(state.compareB)}</select></div></div>
    <div class="compare-summary"><span>Advantage across the selected indicators</span><strong>${a.name===b.name?'Self-match · equal values':comparisonLead}</strong></div>
    <div class="compare-map-layout"><section class="panel compare-map-panel"><div class="panel-title">Province locator</div><div class="small-muted">Click a province to update the pair</div>${mapMarkup({indicator:'population',year:state.year,compare:[state.compareA,state.compareB]})}<div class="legend-row"><span class="province-badge">A · ${a.name}</span><span class="province-badge" style="background:#faf0df;color:#ae7830">B · ${b.name}</span></div><div class="map-tooltip" role="status"></div></section><section class="panel comparison-panel"><div class="panel-top"><div class="panel-title">Indicator scorecard</div><span class="small-muted">Lower poverty and unemployment are favorable</span></div>${comparisonChart(a,b,state.year)}</section></div>${footer()}`;
}

function tableRows(list, year, sortKey, direction, search='') {
  const query=search.trim().toLocaleLowerCase();
  const sorted=list.filter(province=>!query||`${province.name} ${province.region}`.toLocaleLowerCase().includes(query)).sort((a,b)=>{
    const av = sortKey==='name'?a.name:valuesFor(a,year)[sortKey];
    const bv = sortKey==='name'?b.name:valuesFor(b,year)[sortKey];
    return (typeof av==='string'?av.localeCompare(bv):av-bv)*direction;
  });
  return sorted.map(province=>{
    const value=valuesFor(province,year);
    return `<tr data-province="${province.id}" data-province-row="true" tabindex="0" aria-label="Open ${province.name} on atlas"><td class="province-cell">${province.name}<span class="province-region">${province.region}</span></td><td>${value.population.toFixed(1)}m</td><td>Rp ${value.grdp.toFixed(1)}m</td><td>${value.poverty.toFixed(1)}%</td><td>${value.unemployment.toFixed(1)}%</td><td>${value.hdi.toFixed(1)}</td></tr>`;
  }).join('');
}

function provincesPage(state) {
  const rows=tableRows(provinces,state.year,state.sortKey,state.sortDirection,state.search);
  const sortButton=(key,label)=>`<button class="sort-button ${state.sortKey===key?'active':''}" data-sort="${key}" data-arrow="${state.sortDirection===1?' ↑':' ↓'}">${label}</button>`;
  return `<div class="page-heading"><div><div class="eyebrow">Provincial directory · ${state.year}</div><h1>All 38 provinces.</h1><p>Search the country or sort by a measure. Select a row to continue exploring it on the map.</p></div><div class="heading-note">${provinces.length} provinces</div></div>
    <section class="panel table-panel"><div class="table-toolbar"><div><h2>Indonesia by province</h2><p>${state.year===2024?'BPS provincial estimates · rounded · 2024 anchors':'Atlas estimates · BPS 2024 anchors · '+state.year}</p></div><label><span class="sr-only">Search provinces</span><input class="search-input" type="search" placeholder="Find a province…" value="${state.search.replaceAll('"','&quot;')}" data-bind="search"></label></div><div class="table-wrap"><table><thead><tr><th>${sortButton('name','Province')}</th><th>${sortButton('population','Population')}</th><th>${sortButton('grdp','GRDP / person')}</th><th>${sortButton('poverty','Poverty')}</th><th>${sortButton('unemployment','Unemployment')}</th><th>${sortButton('hdi','HDI')}</th></tr></thead><tbody>${rows||'<tr><td colspan="6" class="empty-row">No provinces match that search.</td></tr>'}</tbody></table></div></section>${footer()}`;
}

export function explorerRows(state) {
  return regionProvinces(state.region).map(province=>({province,value:valuesFor(province,state.explorerYear)[state.explorerIndicator]}));
}

function explorerPage(state) {
  const rows=explorerRows(state);
  const meta=indicators[state.explorerIndicator];
  const table=rows.map(({province,value})=>`<tr><td class="province-cell">${province.name}<span class="province-region">${province.region}</span></td><td>${state.explorerYear}</td><td>${formatValue(state.explorerIndicator,value)}</td><td>${sourceLabel(state.explorerIndicator,state.explorerYear)}</td></tr>`).join('');
  return `<div class="page-heading"><div><div class="eyebrow">Indicator explorer · time series</div><h1>Follow a measure through time.</h1><p>Compare yearly movement, then filter the provincial table to a part of the archipelago.</p></div><div class="heading-note"><span class="live-dot"></span>Six annual observations</div></div>
    <div class="explorer-controls"><div class="control-block"><label for="explorer-indicator">Indicator</label><select id="explorer-indicator" data-bind="explorerIndicator">${indicatorOptions(state.explorerIndicator)}</select></div><div class="control-block"><label for="explorer-year">Table year · ${state.explorerYear}</label><select id="explorer-year" data-bind="explorerYear">${yearOptions(state.explorerYear)}</select></div><div class="control-block"><label for="explorer-region">Region</label><select id="explorer-region" data-bind="region">${regionOptions(state.region)}</select></div><button class="csv-button" type="button" data-action="csv">↓ Export CSV</button></div>
    <section class="panel explorer-chart-panel"><div class="panel-top"><div><div class="panel-title">${meta.label} · ${state.region}</div><div class="small-muted">Regional ${state.explorerIndicator==='population'?'total':'average'} · BPS provincial series</div></div><span class="year-chip">2019–2024</span></div>${explorerChart(state.explorerIndicator,state.region,state.explorerYear)}<div class="explorer-caption">Bars show each annual value; the line traces the six-year direction. Highlighted year: ${state.explorerYear}.</div></section>
    <section class="panel table-panel"><div class="table-toolbar"><div><h2>Provincial values · ${state.explorerYear}</h2><p>${rows.length} provinces in ${state.region} · ${sourceLabel(state.explorerIndicator,state.explorerYear)}</p></div></div><div class="table-wrap"><table><thead><tr><th>Province</th><th>Year</th><th>${meta.short}</th><th>Source</th></tr></thead><tbody>${table}</tbody></table></div></section>${footer()}`;
}

function aboutPage() {
  const headline=[['Population','~281.6 million','BPS · 2024'],['GDP','~US$1.4 trillion','World Bank · 2024'],['GDP per capita','~US$4,900','World Bank · 2024'],['Unemployment','~4.9% · Aug','BPS · Aug 2024'],['Inflation','~1.6%','BPS · 2024'],['Poverty','~8.6% · Sep','BPS · Sep 2024'],['HDI','~75.0','BPS · 2024'],['Life expectancy','~74 years','BPS · 2024'],['Literacy','~96%','BPS · 2024']];
  return `<div class="page-heading"><div><div class="eyebrow">About this atlas</div><h1>Numbers need a place.</h1><p>NusaData Atlas puts provincial context before the chart. Begin with geography, then follow the measures that matter.</p></div><div class="heading-note">A field guide to 38 provinces</div></div>
    <div class="about-grid"><section class="panel about-card"><h2>Sources & notes</h2><p>National headlines are rounded from BPS and World Bank 2024 publications. Each headline and provincial indicator carries a nearby source and reference year. A tilde indicates a rounded headline; provincial values are shown to one decimal place for comparison.</p><p>Population, poverty, human development and labor indicators follow BPS releases. GDP and GDP per capita use World Bank 2024 estimates. Provincial GRDP per capita is displayed in million rupiah and is distinct from national GDP per capita in US dollars.</p><ul class="source-list"><li><span>Badan Pusat Statistik (BPS)</span><span>Population, poverty, HDI, labor · 2024</span></li><li><span>World Bank</span><span>GDP and GDP per capita · 2024</span></li><li><span>BPS poverty release</span><span>September 2024 observation</span></li><li><span>BPS labor release</span><span>August 2024 observation</span></li></ul></section>
    <section class="panel about-card"><h2>Indonesia at a glance</h2><p>National headline values shown in the atlas, with source and year for each figure.</p><div class="headline-grid">${headline.map(([label,value,source])=>`<div class="headline-item"><small>${label}</small><b>${value}</b><em>${source}</em></div>`).join('')}</div></section></div>
    <section class="panel about-card" style="margin-top:14px"><h2>Coverage & method</h2><p>The map covers all 38 current provinces, from Aceh to Papua Pegunungan. Provincial indicators show rounded 2019–2024 series with 2024 anchors based on the public figures stated in this atlas brief. Earlier years are interpolated estimates for visual comparison and should not be read as exact releases. Compare pairs use the same year; lower poverty and unemployment are marked favorably. The explorer aggregates population as a regional total and expresses other indicators as an unweighted provincial mean.</p><p>Use the map for a spatial overview, the province directory for quick lookup, and the explorer when the time pattern matters. CSV export contains the currently selected region, indicator, and year.</p></section>${footer()}`;
}

export function renderSite(state) {
  const route=currentRoute();
  let page=route==='#/compare'?comparePage(state):route==='#/provinces'?provincesPage(state):route==='#/explorer'?explorerPage(state):route==='#/about'?aboutPage():atlasPage(state);
  return `${header(route)}<main class="main shell" id="main-content">${page}</main>`;
}

export { provinceById };
