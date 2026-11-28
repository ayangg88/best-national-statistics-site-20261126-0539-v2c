import { indicators, provinces, valuesFor, formatValue } from './data.js';

const shapes = [
  ['Aceh','M90 103 108 89 129 94 137 111 126 129 105 127 91 116'],
  ['Sumatera Utara','M119 131 140 114 163 125 171 147 157 165 136 158 124 144'],
  ['Sumatera Barat','M132 162 153 168 168 188 160 208 142 205 130 185'],
  ['Riau','M166 132 190 130 203 147 201 172 178 180 169 160'],
  ['Jambi','M165 185 188 181 203 198 199 218 178 221 162 207'],
  ['Sumatera Selatan','M184 225 206 219 227 232 224 251 203 263 186 248'],
  ['Bengkulu','M147 211 161 211 174 228 168 251 155 249 146 231'],
  ['Lampung','M207 265 230 255 249 263 251 280 231 289 210 280'],
  ['Kepulauan Bangka Belitung','M242 231 252 223 261 233 258 249 248 252 240 242'],
  ['Kepulauan Riau','M211 137 221 132 229 141 226 151 216 153 209 146'],
  ['DKI Jakarta','M332 337 342 336 347 342 338 346 330 343'],
  ['Jawa Barat','M270 327 291 321 312 327 331 336 329 346 306 349 287 344 271 339'],
  ['Jawa Tengah','M347 338 371 334 394 337 410 343 404 352 380 354 358 350 341 347'],
  ['DI Yogyakarta','M372 351 386 350 392 356 381 360 371 357'],
  ['Jawa Timur','M414 342 439 337 465 340 484 346 482 354 456 358 430 353 409 352'],
  ['Banten','M254 326 268 323 278 330 274 341 261 342 252 336'],
  ['Bali','M494 350 508 348 516 353 509 359 496 357'],
  ['Nusa Tenggara Barat','M523 355 545 351 561 355 557 362 537 364 522 361'],
  ['Nusa Tenggara Timur','M565 357 592 352 617 355 641 351 661 356 654 364 627 363 603 368 581 364'],
  ['Kalimantan Barat','M378 205 397 181 429 174 452 184 456 208 447 233 429 250 403 248 384 230'],
  ['Kalimantan Tengah','M432 253 455 233 478 239 485 260 475 282 452 290 434 276'],
  ['Kalimantan Selatan','M482 264 499 258 510 270 505 284 488 291 476 284'],
  ['Kalimantan Timur','M460 192 481 181 505 191 515 211 508 234 489 244 471 231 456 212'],
  ['Kalimantan Utara','M431 171 446 153 469 157 480 173 463 188 449 184'],
  ['Sulawesi Utara','M559 171 577 165 591 171 586 180 570 182 559 178'],
  ['Gorontalo','M550 186 570 180 581 187 573 196 554 198'],
  ['Sulawesi Tengah','M568 198 584 187 595 193 589 211 577 222 565 215'],
  ['Sulawesi Barat','M548 203 563 199 569 214 560 232 550 228'],
  ['Sulawesi Selatan','M574 223 590 216 601 222 593 244 579 257 569 249'],
  ['Sulawesi Tenggara','M599 215 613 219 620 232 613 251 600 247 594 235'],
  ['Maluku','M666 226 680 219 688 226 681 239 667 242 661 235'],
  ['Maluku Utara','M651 180 664 174 673 181 670 193 659 197 650 190'],
  ['Papua Barat','M747 208 766 198 781 207 777 226 758 235 744 226'],
  ['Papua Barat Daya','M719 231 738 223 752 231 750 248 735 257 720 248'],
  ['Papua','M789 204 814 194 846 200 870 194 895 208 890 229 876 244 853 246 841 259 814 254 796 240 779 229'],
  ['Papua Selatan','M842 260 860 246 883 246 897 261 884 278 858 280 843 273'],
  ['Papua Tengah','M780 239 799 232 816 249 813 270 795 278 778 264'],
  ['Papua Pegunungan','M814 260 836 255 849 269 840 287 819 291 806 278']
];

const palette = ['#dcebe5','#bdd9ca','#8fbea7','#5e9b83','#34775f','#1d5748'];
function shade(value, low, high) {
  const ratio = high === low ? 0.5 : (value - low) / (high - low);
  return palette[Math.min(palette.length - 1, Math.floor(Math.max(0, Math.min(.999, ratio)) * palette.length))];
}

export function mapMarkup({ indicator = 'population', year = 2024, selected = '', compare = [] } = {}) {
  const meta = indicators[indicator];
  const data = provinces.map(province => ({ province, value: valuesFor(province, year)[indicator] }));
  const values = data.map(item => item.value);
  const min = Math.min(...values), max = Math.max(...values);
  const paths = shapes.map(([name, d]) => {
    const item = data.find(entry => entry.province.name === name);
    const chosen = item.province.id === selected;
    const paired = compare.includes(item.province.id);
    return `<path class="province-shape${chosen ? ' is-selected' : ''}${paired ? ' is-paired' : ''}" id="map-${item.province.id}" data-province="${item.province.id}" data-name="${name}" data-value="${formatValue(indicator,item.value)}" d="${d}" fill="${shade(item.value,min,max)}"/>`;
  }).join('');
  return `<svg class="indonesia-map" viewBox="55 75 865 325" role="img" aria-label="Interactive map of Indonesia with 38 provinces, colored by ${meta.label} in ${year}">
    <rect x="55" y="75" width="865" height="325" rx="16" fill="#edf4f1"/>
    <g class="map-grid"><path d="M80 190H900M80 250H900M80 310H900M200 145V395M400 145V395M600 145V395M800 145V395"/></g>
    <g class="map-landmasses" aria-hidden="true"><path d="M91 102 108 82 139 88 160 110 177 139 190 169 204 200 220 230 240 259 252 278 241 292 222 282 205 263 188 246 172 224 158 205 145 183 132 161 119 140 104 124Z"/><path d="M253 324 270 319 291 322 314 326 339 333 365 333 391 333 415 338 440 336 464 339 486 344 484 356 458 361 432 358 405 354 382 358 357 355 333 350 309 351 286 346 265 342Z"/><path d="M372 203 382 181 397 163 418 154 440 157 460 147 478 156 491 173 508 190 518 211 512 232 499 251 485 268 471 284 451 293 432 283 414 270 395 258 379 241 368 222Z"/><path d="M545 203 556 186 553 170 564 157 577 160 590 168 606 169 620 164 632 170 620 180 602 181 589 179 578 184 584 193 596 199 590 210 579 220 574 238 565 253 556 247 561 230 566 214 558 204Z"/><path d="M647 180 659 168 673 173 678 187 670 200 659 197 650 191Z"/><path d="M659 223 671 215 687 219 690 231 682 243 668 244 659 236Z"/><path d="M702 229 720 215 739 207 758 198 780 202 796 215 789 230 774 238 761 250 743 261 728 255 716 244Z"/><path d="M772 209 788 197 810 190 837 193 861 187 883 196 902 210 900 228 886 243 872 251 858 259 842 252 824 259 807 252 793 238 778 231Z"/><path d="M832 257 849 247 871 247 893 257 901 270 890 284 867 286 845 278Z"/><path d="M493 350 509 347 518 352 510 361 497 359ZM523 355 543 351 560 355 557 363 537 365 522 361ZM568 357 592 353 616 355 640 351 662 356 655 365 627 364 604 369 580 365Z"/></g>
    <g class="map-provinces">${paths}</g>
    <g class="map-labels"><text x="120" y="297">SUMATRA</text><text x="349" y="375">JAVA</text><text x="420" y="306">KALIMANTAN</text><text x="558" y="273">SULAWESI</text><text x="801" y="310">PAPUA</text><text x="678" y="270">MALUKU</text></g>
    <g class="map-island-dots"><circle cx="288" cy="308" r="2"/><circle cx="301" cy="312" r="2"/><circle cx="688" cy="306" r="2"/><circle cx="705" cy="313" r="2"/></g>
  </svg>`;
}

export function legendMarkup(indicator, year) {
  const meta = indicators[indicator];
  const data = provinces.map(province => valuesFor(province,year)[indicator]);
  const low = Math.min(...data), high = Math.max(...data);
  return `<div class="legend-row"><span>${indicator === 'population' ? low.toFixed(1)+'m' : low.toFixed(1)}</span><div class="legend-swatches">${palette.map(color=>`<i style="background:${color}"></i>`).join('')}</div><span>${indicator === 'population' ? high.toFixed(1)+'m' : high.toFixed(1)}</span><small>${meta.unit}</small></div>`;
}
