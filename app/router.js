export const routeList = [
  { path: '#/', label: 'Atlas', icon: '01' },
  { path: '#/compare', label: 'Compare', icon: '02' },
  { path: '#/provinces', label: 'Provinces', icon: '03' },
  { path: '#/explorer', label: 'Explorer', icon: '04' },
  { path: '#/about', label: 'About', icon: '05' }
];

export function currentRoute() {
  const route = location.hash || '#/';
  return routeList.some(item => item.path === route) ? route : '#/';
}

export function navigationMarkup(route) {
  return routeList.map(item => `<a href="${item.path}" class="${route===item.path?'active':''}" ${route===item.path?'aria-current="page"':''}><span class="nav-index">${item.icon}</span>${item.label}</a>`).join('');
}
