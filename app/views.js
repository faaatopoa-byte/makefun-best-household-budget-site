// DompetKeluarga: tampilan tiap halaman. Setiap view mengembalikan HTML
// yang dihitung dari data.js, jadi angka di semua halaman selalu sama.

function viewDashboard() {
  const inc = monthIncome('2026-11');
  const exp = monthExpense('2026-11');
  const left = inc - exp;
  const saved = categorySpent('2026-11').tabungan;
  const spent = categorySpent('2026-11');
  const donutParts = CATEGORIES.map(function (c) {
    return { name: c.name, value: spent[c.id], color: c.color };
  }).filter(function (p) { return p.value > 0; });
  const latest = monthTx('2026-11').slice().sort(function (a, b) {
    return b.date.localeCompare(a.date) || b.id - a.id;
  }).slice(0, 6);
  const over = CATEGORIES.filter(function (c) { return spent[c.id] > c.budget; });
  let h = '';
  h += '<header class="page-head"><h1>Uang keluarga bulan ini, jelas semua.</h1>';
  h += '<p>November 2026 · Keluarga Pratama · Pemasukan Rp 12.500.000 dari gaji Ayah dan Ibu.</p></header>';
  h += '<section class="kpi-grid" aria-label="Ringkasan November 2026">';
  h += kpiCard('Pemasukan', fmtRp(inc), 'Gaji Ayah Rp 8.500.000 + gaji Ibu Rp 4.000.000');
  h += kpiCard('Pengeluaran', fmtRp(exp), 'Dari ' + monthTx('2026-11').filter(function (t) { return t.kind === 'out'; }).length + ' transaksi keluar');
  h += kpiCard('Sisa bulan ini', fmtRp(left), left >= 0 ? 'Masih ada sisa untuk ditabung' : 'Pengeluaran lewat pemasukan');
  h += kpiCard('Ditabung bulan ini', fmtRp(saved), 'Masuk ke dana darurat, liburan, dan DP motor');
  h += '</section>';
  if (over.length) {
    h += '<p class="callout warn">Perhatian: ' + over.map(function (c) {
      return esc(c.name) + ' lewat anggaran ' + fmtRp(spent[c.id] - c.budget);
    }).join(', ') + '. Cek halaman Anggaran untuk mengaturnya.</p>';
  }
  h += '<div class="two-col">';
  h += '<section class="panel"><h2>Pemasukan lawan pengeluaran</h2><p class="panel-sub">Enam bulan terakhir, Juni sampai November 2026.</p>' + barChart(sixMonths(), {}) + '</section>';
  h += '<section class="panel"><h2>Pengeluaran November per kategori</h2><p class="panel-sub">Total ' + fmtRp(exp) + ' dari sembilan kategori.</p><div class="donut-wrap">' + donutChart(donutParts, {}) + '</div></section>';
  h += '</div>';
  h += '<div class="two-col">';
  h += '<section class="panel"><h2>Transaksi terbaru</h2><p class="panel-sub">Enam transaksi terakhir di November 2026.</p>' + txTable(latest, false) + '<p class="panel-link"><a href="#/transaksi">Lihat semua transaksi</a></p></section>';
  h += '<section class="panel"><h2>Tujuan tabungan</h2><p class="panel-sub">Tiga tujuan keluarga, terkumpul dari setoran tiap bulan.</p>' + goalList(true) + '<p class="panel-link"><a href="#/tujuan">Kelola tujuan tabungan</a></p></section>';
  h += '</div>';
  return h;
}

function kpiCard(label, value, note) {
  return '<div class="kpi"><p class="kpi-label">' + label + '</p><p class="kpi-value">' + value + '</p><p class="kpi-note">' + note + '</p></div>';
}

function txTable(rows, withActions) {
  if (!rows.length) return '<p class="empty">Belum ada transaksi yang cocok.</p>';
  let h = '<table class="tx-table"><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th>';
  if (withActions) h += '<th class="actions-col">Aksi</th>';
  h += '</tr></thead><tbody>';
  rows.forEach(function (t) {
    const cat = t.kind === 'in' ? 'Pemasukan' : (catById(t.cat) ? catById(t.cat).name : t.cat);
    const sign = t.kind === 'in' ? '+' : '−';
    h += '<tr><td>' + fmtDate(t.date) + '</td><td>' + esc(t.desc) + '</td><td>' + esc(cat) + '</td>';
    h += '<td class="num ' + (t.kind === 'in' ? 'in' : 'out') + '">' + sign + ' ' + fmtRp(t.amount) + '</td>';
    if (withActions) {
      h += '<td class="actions-col"><button type="button" class="btn small" data-edit="' + t.id + '">Ubah</button> <button type="button" class="btn small danger" data-del="' + t.id + '">Hapus</button></td>';
    }
    h += '</tr>';
  });
  h += '</tbody></table>';
  return h;
}

function goalList(compact) {
  let h = '<ul class="goal-list">';
  GOALS.forEach(function (g) {
    const pct = Math.round(g.saved / g.target * 100);
    h += '<li><div class="goal-top"><span class="goal-name">' + esc(g.name) + '</span><span class="goal-pct">' + pct + '%</span></div>';
    h += '<div class="progress"><span style="width:' + Math.min(pct, 100) + '%"></span></div>';
    h += '<p class="goal-nums">' + fmtRp(g.saved) + ' dari ' + fmtRp(g.target) + ' · kurang ' + fmtRp(Math.max(g.target - g.saved, 0)) + '</p>';
    if (!compact) h += '<p class="goal-note">' + esc(g.note) + '</p>';
    h += '</li>';
  });
  h += '</ul>';
  return h;
}

function viewTransaksi(state) {
  let rows = monthTx(state.month).slice();
  if (state.q) {
    const q = state.q.toLowerCase();
    rows = rows.filter(function (t) {
      return t.desc.toLowerCase().indexOf(q) !== -1 || (catById(t.cat) || { name: '' }).name.toLowerCase().indexOf(q) !== -1;
    });
  }
  const sorts = {
    'date-desc': function (a, b) { return b.date.localeCompare(a.date) || b.id - a.id; },
    'date-asc': function (a, b) { return a.date.localeCompare(b.date) || a.id - b.id; },
    'amount-desc': function (a, b) { return b.amount - a.amount; },
    'amount-asc': function (a, b) { return a.amount - b.amount; }
  };
  rows.sort(sorts[state.sort] || sorts['date-desc']);
  const inc = rows.reduce(function (s, t) { return t.kind === 'in' ? s + t.amount : s; }, 0);
  const exp = rows.reduce(function (s, t) { return t.kind === 'out' ? s + t.amount : s; }, 0);
  const monthLabel = state.month === '2026-11' ? 'November 2026' : 'Oktober 2026';
  const editing = state.editId ? TRANSACTIONS.find(function (t) { return t.id === state.editId; }) : null;
  let h = '';
  h += '<header class="page-head"><h1>Transaksi</h1><p>Semua uang masuk dan keluar ' + monthLabel + '. Tambah, ubah, atau hapus, total di halaman lain ikut berubah.</p></header>';
  h += '<section class="panel"><div class="filter-row">';
  h += '<label>Bulan <select id="f-month"><option value="2026-11"' + (state.month === '2026-11' ? ' selected' : '') + '>November 2026</option><option value="2026-10"' + (state.month === '2026-10' ? ' selected' : '') + '>Oktober 2026</option></select></label>';
  h += '<label>Cari <input id="f-q" type="search" placeholder="Contoh: bensin, SPP, pasar" value="' + esc(state.q) + '"></label>';
  h += '<label>Urutkan <select id="f-sort"><option value="date-desc"' + (state.sort === 'date-desc' ? ' selected' : '') + '>Tanggal terbaru</option><option value="date-asc"' + (state.sort === 'date-asc' ? ' selected' : '') + '>Tanggal terlama</option><option value="amount-desc"' + (state.sort === 'amount-desc' ? ' selected' : '') + '>Jumlah terbesar</option><option value="amount-asc"' + (state.sort === 'amount-asc' ? ' selected' : '') + '>Jumlah terkecil</option></select></label>';
  h += '</div>';
  h += '<p class="summary-line">Menampilkan ' + rows.length + ' transaksi · Masuk ' + fmtRp(inc) + ' · Keluar ' + fmtRp(exp) + ' · Sisa ' + fmtRp(inc - exp) + '</p>';
  h += txTable(rows, true);
  h += '</section>';
  h += '<section class="panel"><h2>' + (editing ? 'Ubah transaksi' : 'Tambah transaksi') + '</h2>';
  h += '<form id="tx-form" class="form-grid">';
  h += '<label>Tanggal <input id="tx-date" type="date" value="' + (editing ? editing.date : '2026-11-26') + '" required></label>';
  h += '<label>Keterangan <input id="tx-desc" type="text" maxlength="80" placeholder="Contoh: Belanja pasar pagi" value="' + (editing ? esc(editing.desc) : '') + '" required></label>';
  h += '<label>Kategori <select id="tx-cat">' + CATEGORIES.map(function (c) {
    return '<option value="' + c.id + '"' + (editing && editing.cat === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>';
  }).join('') + '</select></label>';
  h += '<label>Jumlah (Rp) <input id="tx-amount" type="number" min="1000" step="1000" placeholder="150000" value="' + (editing ? editing.amount : '') + '" required></label>';
  h += '<label>Jenis <select id="tx-kind"><option value="out"' + (!editing || editing.kind === 'out' ? ' selected' : '') + '>Keluar</option><option value="in"' + (editing && editing.kind === 'in' ? ' selected' : '') + '>Masuk</option></select></label>';
  h += '<div class="form-actions"><button type="submit" class="btn primary">' + (editing ? 'Simpan perubahan' : 'Tambah transaksi') + '</button>';
  if (editing) h += ' <button type="button" class="btn" id="tx-cancel">Batal</button>';
  h += '</div></form><p class="form-note" id="tx-note"></p></section>';
  return h;
}

function viewAnggaran() {
  const spent = categorySpent('2026-11');
  const total = totalBudget();
  const used = monthExpense('2026-11');
  let h = '';
  h += '<header class="page-head"><h1>Anggaran</h1><p>Anggaran tiap kategori untuk November 2026. Total anggaran ' + fmtRp(total) + ', sama dengan pemasukan sebulan, jadi tiap rupiah sudah punya tempat.</p></header>';
  h += '<section class="kpi-grid three">';
  h += kpiCard('Total anggaran', fmtRp(total), 'Sembilan kategori, November 2026');
  h += kpiCard('Sudah terpakai', fmtRp(used), Math.round(used / total * 100) + '% dari total anggaran');
  h += kpiCard('Sisa anggaran', fmtRp(total - used), 'Sisa ini bisa masuk tabungan');
  h += '</section>';
  h += '<div class="budget-grid">';
  CATEGORIES.forEach(function (c) {
    const s = spent[c.id];
    const pct = Math.round(s / c.budget * 100);
    const over = s > c.budget;
    h += '<section class="panel budget-card' + (over ? ' over' : '') + '"><div class="budget-head"><h2>' + esc(c.name) + '</h2><span class="budget-pct">' + pct + '%</span></div>';
    h += '<div class="progress' + (over ? ' over' : '') + '"><span style="width:' + Math.min(pct, 100) + '%;background:' + c.color + '"></span></div>';
    h += '<p class="budget-nums">' + fmtRp(s) + ' dari ' + fmtRp(c.budget) + '</p>';
    h += '<p class="budget-status">' + (over ? 'Lebih ' + fmtRp(s - c.budget) + ' dari anggaran' : 'Sisa ' + fmtRp(c.budget - s)) + '</p>';
    h += '<label class="budget-edit">Ubah anggaran (Rp) <span class="budget-edit-row"><input type="number" min="0" step="50000" value="' + c.budget + '" id="budget-' + c.id + '"> <button type="button" class="btn small" data-budget="' + c.id + '">Simpan</button></span></label>';
    h += '</section>';
  });
  h += '</div>';
  return h;
}

function viewTujuan() {
  let h = '';
  h += '<header class="page-head"><h1>Tujuan Tabungan</h1><p>Tiga tujuan keluarga Pratama. Setoran tiap bulan masuk lewat transaksi tabungan, jadi angka di sini sama dengan yang tercatat di Transaksi.</p></header>';
  h += '<div class="goal-grid">';
  GOALS.forEach(function (g) {
    const pct = Math.round(g.saved / g.target * 100);
    h += '<section class="panel goal-card"><h2>' + esc(g.name) + '</h2><p class="goal-big">' + fmtRp(g.saved) + '</p>';
    h += '<p class="goal-nums">dari target ' + fmtRp(g.target) + ' · ' + pct + '% · kurang ' + fmtRp(Math.max(g.target - g.saved, 0)) + '</p>';
    h += '<div class="progress"><span style="width:' + Math.min(pct, 100) + '%"></span></div>';
    h += '<p class="goal-note">' + esc(g.note) + '</p>';
    h += '<label class="fund-row">Tambah dana (Rp) <span class="budget-edit-row"><input type="number" min="1000" step="1000" placeholder="100000" id="fund-' + g.id + '"> <button type="button" class="btn small primary" data-fund="' + g.id + '">Tambah</button></span></label>';
    h += '</section>';
  });
  h += '</div>';
  h += '<section class="panel"><h2>Buat tujuan baru</h2><form id="goal-form" class="form-grid">';
  h += '<label>Nama tujuan <input id="goal-name" type="text" maxlength="60" placeholder="Contoh: Renovasi dapur" required></label>';
  h += '<label>Target (Rp) <input id="goal-target" type="number" min="1000" step="1000" placeholder="5000000" required></label>';
  h += '<label>Sudah terkumpul (Rp) <input id="goal-saved" type="number" min="0" step="1000" placeholder="0" value="0"></label>';
  h += '<div class="form-actions"><button type="submit" class="btn primary">Buat tujuan</button></div></form><p class="form-note" id="goal-note"></p></section>';
  return h;
}

function viewLaporan() {
  const nov = categorySpent('2026-11');
  const okt = categorySpent('2026-10');
  const novExp = monthExpense('2026-11');
  const oktExp = monthExpense('2026-10');
  const diff = novExp - oktExp;
  const donutParts = CATEGORIES.map(function (c) {
    return { name: c.name, value: nov[c.id], color: c.color };
  }).filter(function (p) { return p.value > 0; });
  let h = '';
  h += '<header class="page-head"><h1>Laporan dan Grafik</h1><p>November 2026 dibanding Oktober 2026. Pengeluaran ' + (diff >= 0 ? 'naik' : 'turun') + ' ' + fmtRp(Math.abs(diff)) + ' dari bulan lalu.</p></header>';
  h += '<section class="kpi-grid three">';
  h += kpiCard('Pengeluaran November', fmtRp(novExp), 'Dari ' + monthTx('2026-11').filter(function (t) { return t.kind === 'out'; }).length + ' transaksi keluar');
  h += kpiCard('Pengeluaran Oktober', fmtRp(oktExp), 'Dari ' + monthTx('2026-10').filter(function (t) { return t.kind === 'out'; }).length + ' transaksi keluar');
  h += kpiCard('Selisih', (diff >= 0 ? '+' : '−') + ' ' + fmtRp(Math.abs(diff)), diff >= 0 ? 'November lebih boros dari Oktober' : 'November lebih hemat dari Oktober');
  h += '</section>';
  h += '<div class="two-col">';
  h += '<section class="panel"><h2>Pemasukan lawan pengeluaran</h2><p class="panel-sub">Enam bulan terakhir, Juni sampai November 2026.</p>' + barChart(sixMonths(), {}) + '</section>';
  h += '<section class="panel"><h2>Pengeluaran November per kategori</h2><p class="panel-sub">Total ' + fmtRp(novExp) + ' dari sembilan kategori.</p><div class="donut-wrap">' + donutChart(donutParts, {}) + '</div></section>';
  h += '</div>';
  h += '<section class="panel"><h2>Per kategori: November lawan Oktober</h2>';
  h += '<table class="tx-table"><thead><tr><th>Kategori</th><th class="num">November</th><th class="num">Oktober</th><th class="num">Selisih</th></tr></thead><tbody>';
  CATEGORIES.forEach(function (c) {
    const d = nov[c.id] - okt[c.id];
    const pct = okt[c.id] ? Math.round(d / okt[c.id] * 100) : 0;
    h += '<tr><td>' + esc(c.name) + '</td><td class="num">' + fmtRp(nov[c.id]) + '</td><td class="num">' + fmtRp(okt[c.id]) + '</td><td class="num ' + (d > 0 ? 'out' : 'in') + '">' + (d >= 0 ? '+' : '−') + ' ' + fmtRp(Math.abs(d)) + ' (' + (pct >= 0 ? '+' : '') + pct + '%)</td></tr>';
  });
  h += '</tbody></table></section>';
  return h;
}

function viewKalkulator() {
  let h = '';
  h += '<header class="page-head"><h1>Kalkulator</h1><p>Dua hitungan yang sering dipakai keluarga: kapan tabungan sampai target, dan pembagian gaji cara 50/30/20.</p></header>';
  h += '<div class="two-col">';
  h += '<section class="panel"><h2>Kalkulator tabungan</h2><p class="panel-sub">Isi target dan setoran tiap bulan, kalkulator menghitung berapa bulan lagi dan kira-kira selesai kapan.</p>';
  h += '<form id="calc-save" class="form-grid single">';
  h += '<label>Target tabungan (Rp) <input id="cs-target" type="number" min="1000" step="100000" value="20000000" required></label>';
  h += '<label>Sudah terkumpul (Rp) <input id="cs-saved" type="number" min="0" step="100000" value="12400000"></label>';
  h += '<label>Setoran tiap bulan (Rp) <input id="cs-monthly" type="number" min="1000" step="50000" value="1200000" required></label>';
  h += '<div class="form-actions"><button type="submit" class="btn primary">Hitung</button></div></form>';
  h += '<p class="calc-result" id="cs-result">Contoh: target Rp 20.000.000, sudah ada Rp 12.400.000, setor Rp 1.200.000 sebulan.</p></section>';
  h += '<section class="panel"><h2>Kalkulator anggaran 50/30/20</h2><p class="panel-sub">Cara sederhana membagi gaji: 50% kebutuhan, 30% keinginan, 20% tabungan.</p>';
  h += '<form id="calc-split" class="form-grid single">';
  h += '<label>Pemasukan sebulan (Rp) <input id="cp-income" type="number" min="1000" step="100000" value="12500000" required></label>';
  h += '<div class="form-actions"><button type="submit" class="btn primary">Hitung</button></div></form>';
  h += '<div class="calc-result" id="cp-result"><p>Contoh: pemasukan Rp 12.500.000 sebulan.</p></div></section>';
  h += '</div>';
  h += '<section class="panel"><h2>Kenapa 50/30/20?</h2><p class="panel-text">Kebutuhan itu yang wajib dibayar tiap bulan: belanja harian, listrik dan air, transport, SPP anak, cicilan. Keinginan itu yang bikin hidup enak tapi bisa ditunda: nonton, jajan, langganan streaming. Tabungan itu yang disisihkan dulu di awal bulan, bukan sisa kalau ada. Keluarga Pratama sendiri menabung Rp 2.000.000 sebulan, sekitar 16% dari pemasukan, dan pelan-pelan menaikannya ke 20%.</p></section>';
  return h;
}
