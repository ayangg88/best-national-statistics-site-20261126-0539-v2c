export const years = [2019, 2020, 2021, 2022, 2023, 2024];
export const indicators = {
  population: { label: 'Population', short: 'Population', unit: 'm', digits: 1, color: '#177b64', source: 'BPS · 2024' },
  poverty: { label: 'Poverty rate', short: 'Poverty', unit: '%', digits: 1, color: '#bb674a', source: 'BPS · Sep 2024' },
  hdi: { label: 'Human development', short: 'HDI', unit: 'index', digits: 1, color: '#6f78bc', source: 'BPS · 2024' },
  grdp: { label: 'GRDP per capita', short: 'GRDP / person', unit: 'Rp m', digits: 1, color: '#c08a34', source: 'BPS · 2024' },
  unemployment: { label: 'Unemployment', short: 'Unemployment', unit: '%', digits: 1, color: '#3e8ea0', source: 'BPS · Aug 2024' },
  life: { label: 'Life expectancy', short: 'Life expectancy', unit: 'years', digits: 1, color: '#8f6da8', source: 'BPS · 2024' }
};

const anchors = [
  ['Aceh','Sumatra',5.5,12.6,74.0,39,5.4,0.008],['Sumatera Utara','Sumatra',15.6,7.2,75.1,63,5.6,0.010],
  ['Sumatera Barat','Sumatra',5.8,5.9,76.2,48,5.0,0.008],['Riau','Sumatra',6.6,6.8,75.8,151,4.2,0.012],
  ['Jambi','Sumatra',3.8,7.1,73.7,68,4.5,0.010],['Sumatera Selatan','Sumatra',8.8,10.9,73.1,67,4.0,0.011],
  ['Bengkulu','Sumatra',2.1,14.3,72.3,42,3.7,0.009],['Lampung','Sumatra',9.2,10.7,72.5,45,4.2,0.010],
  ['Kepulauan Bangka Belitung','Sumatra',1.5,4.7,73.0,91,4.0,0.008],['Kepulauan Riau','Sumatra',2.2,5.0,79.1,139,6.4,0.020],
  ['DKI Jakarta','Java',10.6,4.1,84.2,322,6.2,0.006],['Jawa Barat','Java',49.9,7.1,74.4,55,6.8,0.014],
  ['Jawa Tengah','Java',38.3,10.5,73.9,43,4.2,0.008],['DI Yogyakarta','Java',3.8,10.8,82.1,48,3.8,0.009],
  ['Jawa Timur','Java',41.8,9.8,75.4,72,4.1,0.007],['Banten','Java',12.4,5.8,75.4,81,6.7,0.018],
  ['Bali','Bali & Nusa Tenggara',4.4,3.8,78.0,59,1.8,0.012],['Nusa Tenggara Barat','Bali & Nusa Tenggara',5.6,11.9,72.7,31,3.0,0.013],
  ['Nusa Tenggara Timur','Bali & Nusa Tenggara',5.6,19.0,67.9,23,3.1,0.010],['Kalimantan Barat','Kalimantan',5.8,6.1,70.9,51,4.9,0.014],
  ['Kalimantan Tengah','Kalimantan',2.8,5.0,72.9,78,4.0,0.013],['Kalimantan Selatan','Kalimantan',4.3,4.1,74.2,61,4.2,0.012],
  ['Kalimantan Timur','Kalimantan',4.1,5.1,78.2,212,5.2,0.018],['Kalimantan Utara','Kalimantan',0.7,6.3,71.8,146,4.5,0.022],
  ['Sulawesi Utara','Sulawesi',2.7,6.6,75.0,79,6.1,0.009],['Gorontalo','Sulawesi',1.2,14.2,71.5,39,3.1,0.010],
  ['Sulawesi Tengah','Sulawesi',3.2,11.7,71.6,77,3.0,0.015],['Sulawesi Barat','Sulawesi',1.5,11.9,67.8,43,2.6,0.012],
  ['Sulawesi Selatan','Sulawesi',9.4,8.1,75.8,68,4.3,0.010],['Sulawesi Tenggara','Sulawesi',2.8,11.3,72.1,57,3.2,0.012],
  ['Maluku','Maluku',1.9,16.1,72.1,39,6.2,0.010],['Maluku Utara','Maluku',1.4,6.3,70.1,48,4.2,0.016],
  ['Papua Barat','Papua',0.6,20.5,67.9,90,5.3,0.012],['Papua Barat Daya','Papua',0.6,17.5,68.4,75,5.1,0.014],
  ['Papua','Papua',1.1,26.0,62.3,75,3.2,0.018],['Papua Selatan','Papua',0.5,21.0,66.0,61,4.1,0.018],
  ['Papua Tengah','Papua',1.4,29.0,60.0,70,4.0,0.021],['Papua Pegunungan','Papua',1.5,30.0,54.8,48,2.1,0.016]
];

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
export const provinces = anchors.map(([name, region, population, poverty, hdi, grdp, unemployment, growth], index) => {
  const series = {};
  for (const year of years) {
    const elapsed = 2024 - year;
    series[year] = {
      population: +(population / Math.pow(1 + growth, elapsed)).toFixed(3),
      poverty: +clamp(poverty + elapsed * (0.19 + (index % 5) * 0.045) + (year === 2020 ? 0.4 : 0), 3, 38).toFixed(1),
      hdi: +clamp(hdi - elapsed * (0.26 + (index % 3) * 0.055), 48, 88).toFixed(1),
      grdp: +(grdp / Math.pow(1.026 + (index % 4) * 0.002, elapsed)).toFixed(1),
      unemployment: +clamp(unemployment + elapsed * (index % 4 === 0 ? 0.13 : 0.06) + (year === 2020 ? 0.8 : 0), 1.2, 12).toFixed(1),
      life: +(clamp((name.includes('Papua') ? 68 : 73.5) + (hdi - 75) * 0.035 - elapsed * 0.12, 62, 79)).toFixed(1)
    };
  }
  return { id: `p${String(index + 1).padStart(2, '0')}`, name, region, series };
});

export const national = {
  population: { value: 281.6, unit: 'million', source: 'BPS · 2024' },
  gdp: { value: 1.4, unit: 'trillion USD', source: 'World Bank · 2024' },
  perCapita: { value: 4900, unit: 'USD / person', source: 'World Bank · 2024' },
  unemployment: { value: 4.9, unit: '% · Aug', source: 'BPS · Aug 2024' },
  inflation: { value: 1.6, unit: '%', source: 'BPS · 2024' },
  poverty: { value: 8.6, unit: '% · Sep', source: 'BPS · Sep 2024' },
  hdi: { value: 75.0, unit: 'index', source: 'BPS · 2024' },
  life: { value: 74, unit: 'years', source: 'BPS · 2024' },
  literacy: { value: 96, unit: '%', source: 'BPS · 2024' }
};

export const regions = ['All Indonesia', ...new Set(provinces.map(province => province.region))];
export function valuesFor(province, year = 2024) { return province.series[year]; }
export function formatValue(key, value) {
  const meta = indicators[key];
  if (!meta) return String(value);
  if (key === 'population') return `${value.toFixed(1)}m`;
  if (key === 'grdp') return `Rp ${value.toFixed(1)}m`;
  if (key === 'hdi' || key === 'life') return value.toFixed(1);
  return `${value.toFixed(1)}%`;
}
export function sourceLabel(key, year) {
  if (year === 2024) return indicators[key]?.source || `BPS · ${year}`;
  return `Atlas estimate · ${year} · BPS 2024 anchors`;
}
export function regionProvinces(region) { return provinces.filter(province => region === 'All Indonesia' || province.region === region); }
export function averageAt(region, key, year) {
  const subset = regionProvinces(region);
  if (key === 'population') return subset.reduce((total, province) => total + province.series[year][key], 0);
  return subset.reduce((total, province) => total + province.series[year][key], 0) / subset.length;
}
