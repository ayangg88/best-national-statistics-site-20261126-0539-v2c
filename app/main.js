import { provinces, indicators, years, valuesFor, formatValue, sourceLabel } from './data.js';
import { renderSite, explorerRows } from './views.js';
import { currentRoute } from './router.js';

const state = {
  indicator: 'population', year: 2024, selected: 'p12',
  compareA: 'p12', compareB: 'p15', compareMapSlot: 'compareA',
  sortKey: 'population', sortDirection: -1, search: '',
  explorerIndicator: 'population', explorerYear: 2024, region: 'All Indonesia'
};

const root = document.querySelector('#app');
function render(preserveFocus = false) {
  const active = preserveFocus ? document.activeElement : null;
  const bind = active?.dataset?.bind;
  const start = active && 'selectionStart' in active ? active.selectionStart : null;
  const end = active && 'selectionEnd' in active ? active.selectionEnd : null;
  root.innerHTML = renderSite(state);
  if (bind) {
    const replacement = root.querySelector(`[data-bind="${bind}"]`);
    replacement?.focus();
    if (replacement && start !== null && typeof replacement.setSelectionRange === 'function') replacement.setSelectionRange(start,end);
  }
}

function selectedProvince(id) { return provinces.find(province => province.id === id); }
function filterProvinceRows(query) {
  const normalized=query.trim().toLocaleLowerCase();
  const rows=[...root.querySelectorAll('[data-province-row]')];
  let visible=0;
  for (const row of rows) {
    const province=selectedProvince(row.dataset.province);
    row.hidden=!!normalized && !`${province.name} ${province.region}`.toLocaleLowerCase().includes(normalized);
    if (!row.hidden) visible++;
  }
  const body=root.querySelector('.table-panel tbody');
  let empty=body?.querySelector('[data-empty-search]');
  if (body && visible===0 && !empty) {
    empty=document.createElement('tr'); empty.dataset.emptySearch='true'; empty.innerHTML='<td colspan="6" class="empty-row">No provinces match that search.</td>'; body.append(empty);
  } else if (visible>0) empty?.remove();
  const counter=root.querySelector('.table-toolbar p');
  if (counter) counter.textContent=`${visible} matching provinces · ${sourceLabel('population',state.year)}`;
}
function applyBinding(element) {
  const key=element.dataset.bind;
  if (key==='year') state.year=Number(element.value);
  else if (key==='explorerYear') state.explorerYear=Number(element.value);
  else if (key==='indicator') state.indicator=element.value;
  else if (key==='explorerIndicator') state.explorerIndicator=element.value;
  else if (key==='region') state.region=element.value;
  else if (key==='compareA' || key==='compareB') state[key]=element.value;
  else if (key==='search') { state.search=element.value; filterProvinceRows(state.search); return; }
  render(key==='search');
}

function downloadCsv() {
  const meta=indicators[state.explorerIndicator];
  const rows=explorerRows(state);
  const csvCell=value=>`"${String(value).replaceAll('"','""')}"`;
  const lines=[['Province','Region','Year','Indicator','Value','Unit'].map(csvCell).join(',')];
  for (const {province,value} of rows) lines.push([
    province.name,province.region,state.explorerYear,meta.label,value.toFixed(1),meta.unit
  ].map(csvCell).join(','));
  const blob=new Blob([`\uFEFF${lines.join('\r\n')}\r\n`],{type:'text/csv;charset=utf-8'});
  const anchor=document.createElement('a');
  anchor.href=URL.createObjectURL(blob);
  anchor.download=`nusadata-${state.explorerIndicator}-${state.region.toLowerCase().replaceAll(' ','-')}-${state.explorerYear}.csv`;
  document.body.append(anchor); anchor.click(); anchor.remove();
  setTimeout(()=>URL.revokeObjectURL(anchor.href),1000);
}

function handleMapClick(path) {
  const id=path.dataset.province;
  if (!id) return;
  if (currentRoute()==='#/compare') {
    state[state.compareMapSlot]=id;
    state.compareMapSlot=state.compareMapSlot==='compareA'?'compareB':'compareA';
  } else {
    state.selected=id;
  }
  render();
}

root.addEventListener('input',event=>{
  const element=event.target.closest('[data-bind]');
  if (element && ['year','search'].includes(element.dataset.bind)) applyBinding(element);
});
root.addEventListener('change',event=>{
  const element=event.target.closest('[data-bind]');
  if (element && !['year','search'].includes(element.dataset.bind)) applyBinding(element);
});
root.addEventListener('click',event=>{
  const path=event.target.closest('.province-shape');
  if (path) { handleMapClick(path); return; }
  const sort=event.target.closest('[data-sort]');
  if (sort) {
    const key=sort.dataset.sort;
    state.sortDirection=state.sortKey===key?-state.sortDirection:(key==='name'?1:-1);
    state.sortKey=key;
    render();
    return;
  }
  const row=event.target.closest('[data-province-row]');
  if (row) {
    state.selected=row.dataset.province;
    location.hash='#/';
    render();
    return;
  }
  if (event.target.closest('[data-action="csv"]')) downloadCsv();
});
root.addEventListener('keydown',event=>{
  const row=event.target.closest('[data-province-row]');
  if (row && (event.key==='Enter'||event.key===' ')) { event.preventDefault(); row.click(); }
});
root.addEventListener('pointerover',event=>{
  const path=event.target.closest('.province-shape');
  if (!path) return;
  const tooltip=root.querySelector('.map-tooltip');
  if (!tooltip) return;
  tooltip.innerHTML=`<b>${path.dataset.name}</b><br>${path.dataset.value}`;
  tooltip.style.display='block';
  tooltip.style.left=`${Math.min(window.innerWidth-190,event.clientX+13)}px`;
  tooltip.style.top=`${Math.max(8,event.clientY-30)}px`;
});
root.addEventListener('pointermove',event=>{
  const path=event.target.closest('.province-shape');
  const tooltip=root.querySelector('.map-tooltip');
  if (path && tooltip) {
    tooltip.style.left=`${Math.min(window.innerWidth-190,event.clientX+13)}px`;
    tooltip.style.top=`${Math.max(8,event.clientY-30)}px`;
  }
});
root.addEventListener('pointerout',event=>{
  if (!event.target.closest('.province-shape')) return;
  if (event.relatedTarget?.closest?.('.province-shape')) return;
  const tooltip=root.querySelector('.map-tooltip');
  if (tooltip) tooltip.style.display='none';
});
window.addEventListener('hashchange',()=>render());
if (!location.hash) location.hash='#/';
render();
