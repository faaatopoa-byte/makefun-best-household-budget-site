// DompetKeluarga: grafik SVG digambar kode sendiri, tanpa library.
// Dua jenis grafik: batang berpasangan (pemasukan vs pengeluaran per bulan)
// dan donat (pembagian pengeluaran per kategori).

function barChart(rows, opts) {
  const width = opts.width || 560;
  const height = opts.height || 240;
  const padL = 58, padR = 8, padT = 14, padB = 30;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;
  const max = Math.max.apply(null, rows.map(function (r) { return Math.max(r.income, r.expense); })) || 1;
  const nice = Math.ceil(max / 5000000) * 5000000;
  const groupW = innerW / rows.length;
  const barW = Math.min(26, (groupW - 18) / 2);
  let s = '';
  s += '<svg viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="Grafik batang pemasukan dan pengeluaran enam bulan terakhir" class="chart-svg">';
  for (let g = 0; g <= 2; g++) {
    const v = nice * g / 2;
    const y = padT + innerH - (v / nice) * innerH;
    s += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (width - padR) + '" y2="' + y.toFixed(1) + '" class="grid-line"/>';
    s += '<text x="' + (padL - 8) + '" y="' + (y + 4).toFixed(1) + '" class="chart-axis" text-anchor="end">' + fmtShort(v) + '</text>';
  }
  rows.forEach(function (r, i) {
    const cx = padL + groupW * i + groupW / 2;
    const hIn = (r.income / nice) * innerH;
    const hOut = (r.expense / nice) * innerH;
    s += '<rect x="' + (cx - barW - 2).toFixed(1) + '" y="' + (padT + innerH - hIn).toFixed(1) + '" width="' + barW + '" height="' + hIn.toFixed(1) + '" rx="3" class="bar-in"/>';
    s += '<rect x="' + (cx + 2).toFixed(1) + '" y="' + (padT + innerH - hOut).toFixed(1) + '" width="' + barW + '" height="' + hOut.toFixed(1) + '" rx="3" class="bar-out"/>';
    s += '<text x="' + cx.toFixed(1) + '" y="' + (height - 10) + '" class="chart-axis" text-anchor="middle">' + esc(r.short) + '</text>';
  });
  s += '</svg>';
  s += '<p class="legend"><span class="swatch sw-in"></span> Pemasukan <span class="swatch sw-out"></span> Pengeluaran</p>';
  return s;
}

function donutChart(parts, opts) {
  const size = opts.size || 220;
  const thick = opts.thick || 34;
  const cx = size / 2, cy = size / 2, r = (size - thick) / 2;
  const total = parts.reduce(function (s, p) { return s + p.value; }, 0) || 1;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  let s = '';
  s += '<svg viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="Grafik donat pembagian pengeluaran per kategori" class="chart-svg donut">';
  parts.forEach(function (p) {
    const frac = p.value / total;
    const len = Math.max(frac * circ - 2, 0.5);
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r.toFixed(1) + '" fill="none" stroke="' + p.color + '" stroke-width="' + thick + '" stroke-dasharray="' + len.toFixed(1) + ' ' + (circ - len).toFixed(1) + '" stroke-dashoffset="' + (-offset).toFixed(1) + '" transform="rotate(-90 ' + cx + ' ' + cy + ')"/>';
    offset += frac * circ;
  });
  s += '<text x="' + cx + '" y="' + (cy - 4) + '" class="donut-total" text-anchor="middle">' + fmtShort(total) + '</text>';
  s += '<text x="' + cx + '" y="' + (cy + 16) + '" class="donut-label" text-anchor="middle">pengeluaran</text>';
  s += '</svg>';
  s += '<ul class="donut-keys">';
  // Persen dibulatkan, lalu selisih pembulatan dibebankan ke segmen
  // terbesar, supaya jumlah yang tampil selalu 100%.
  const pcts = parts.map(function (p) { return Math.round(p.value / total * 100); });
  const drift = 100 - pcts.reduce(function (a, b) { return a + b; }, 0);
  if (drift !== 0 && pcts.length) {
    let biggest = 0;
    parts.forEach(function (p, i) { if (p.value > parts[biggest].value) biggest = i; });
    pcts[biggest] += drift;
  }
  parts.forEach(function (p, i) {
    const pct = pcts[i];
    s += '<li><span class="swatch" style="background:' + p.color + '"></span>' + esc(p.name) + ' <span class="donut-pct">' + pct + '%</span></li>';
  });
  s += '</ul>';
  return s;
}
