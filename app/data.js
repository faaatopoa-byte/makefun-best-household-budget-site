// DompetKeluarga: semua angka situs ini.
// Satu sumber data. Setiap total di halaman mana pun dihitung dari daftar
// transaksi di bawah, jadi angka dashboard, anggaran, dan laporan tidak
// mungkin beda satu sama lain. Keluarga contoh: Keluarga Pratama,
// pemasukan Rp 12.500.000 per bulan (Ayah Rp 8.500.000 + Ibu Rp 4.000.000).

const CATEGORIES = [
  { id: 'belanja',    name: 'Belanja Harian',   budget: 3000000, color: '#1d6b45' },
  { id: 'transport',  name: 'Transport',        budget: 1200000, color: '#c07f16' },
  { id: 'listrik',    name: 'Listrik & Air',    budget: 800000,  color: '#2e7d9e' },
  { id: 'pendidikan', name: 'Pendidikan Anak',  budget: 1500000, color: '#7d5ba6' },
  { id: 'kesehatan',  name: 'Kesehatan',       budget: 600000,  color: '#b3402e' },
  { id: 'hiburan',    name: 'Hiburan',          budget: 700000,  color: '#c25e7a' },
  { id: 'cicilan',    name: 'Cicilan',          budget: 2200000, color: '#4a5a6b' },
  { id: 'tabungan',   name: 'Tabungan',         budget: 2000000, color: '#8a6d1f' },
  { id: 'lainnya',    name: 'Lainnya',          budget: 500000,  color: '#8a8a7a' }
];

const MONTHS = [
  { key: '2026-11', label: 'November 2026', short: 'Nov' },
  { key: '2026-10', label: 'Oktober 2026',  short: 'Okt' }
];

// Riwayat Juni sampai September 2026, ringkasan saja. Oktober dan November
// dihitung dari transaksi di bawah, bukan dari angka ketikan.
const HISTORY = [
  { key: '2026-06', short: 'Jun', income: 12500000, expense: 11420000 },
  { key: '2026-07', short: 'Jul', income: 12500000, expense: 11680000 },
  { key: '2026-08', short: 'Agu', income: 12500000, expense: 11350000 },
  { key: '2026-09', short: 'Sep', income: 12500000, expense: 11900000 }
];

let TRANSACTIONS = [
  // November 2026: pemasukan
  { id: 1,  date: '2026-11-01', desc: 'Gaji Ayah',                          cat: 'income', amount: 8500000, kind: 'in' },
  { id: 2,  date: '2026-11-05', desc: 'Gaji Ibu',                           cat: 'income', amount: 4000000, kind: 'in' },
  // November 2026: belanja harian, total 3.145.000 (lewat anggaran 3.000.000)
  { id: 3,  date: '2026-11-01', desc: 'Belanja pasar pagi',                 cat: 'belanja', amount: 310000, kind: 'out' },
  { id: 4,  date: '2026-11-06', desc: 'Belanja mingguan supermarket',       cat: 'belanja', amount: 685000, kind: 'out' },
  { id: 5,  date: '2026-11-13', desc: 'Belanja bulanan kebutuhan dapur',    cat: 'belanja', amount: 940000, kind: 'out' },
  { id: 6,  date: '2026-11-20', desc: 'Belanja mingguan supermarket',       cat: 'belanja', amount: 720000, kind: 'out' },
  { id: 7,  date: '2026-11-27', desc: 'Belanja pasar pagi',                 cat: 'belanja', amount: 490000, kind: 'out' },
  // November 2026: transport, total 1.080.000
  { id: 8,  date: '2026-11-03', desc: 'Bensin mobil',                      cat: 'transport', amount: 350000, kind: 'out' },
  { id: 9,  date: '2026-11-10', desc: 'Bensin motor dan parkir',           cat: 'transport', amount: 180000, kind: 'out' },
  { id: 10, date: '2026-11-18', desc: 'Bensin mobil',                      cat: 'transport', amount: 350000, kind: 'out' },
  { id: 11, date: '2026-11-25', desc: 'Bensin motor dan tol',              cat: 'transport', amount: 200000, kind: 'out' },
  // November 2026: listrik dan air, total 765.000
  { id: 12, date: '2026-11-06', desc: 'Token listrik',                     cat: 'listrik', amount: 580000, kind: 'out' },
  { id: 13, date: '2026-11-09', desc: 'Tagihan air PDAM',                  cat: 'listrik', amount: 185000, kind: 'out' },
  // November 2026: pendidikan anak, total 1.350.000
  { id: 14, date: '2026-11-03', desc: 'SPP sekolah anak',                  cat: 'pendidikan', amount: 850000, kind: 'out' },
  { id: 15, date: '2026-11-10', desc: 'Buku dan alat tulis',               cat: 'pendidikan', amount: 220000, kind: 'out' },
  { id: 16, date: '2026-11-17', desc: 'Les matematika anak',               cat: 'pendidikan', amount: 280000, kind: 'out' },
  // November 2026: kesehatan, total 420.000
  { id: 17, date: '2026-11-05', desc: 'Obat dan vitamin',                  cat: 'kesehatan', amount: 170000, kind: 'out' },
  { id: 18, date: '2026-11-12', desc: 'Periksa dokter gigi',               cat: 'kesehatan', amount: 250000, kind: 'out' },
  // November 2026: hiburan, total 480.000
  { id: 19, date: '2026-11-08', desc: 'Nonton bioskop sekeluarga',         cat: 'hiburan', amount: 240000, kind: 'out' },
  { id: 20, date: '2026-11-15', desc: 'Langganan streaming dan main ke taman', cat: 'hiburan', amount: 240000, kind: 'out' },
  // November 2026: cicilan, total 2.200.000
  { id: 21, date: '2026-11-01', desc: 'Cicilan motor',                     cat: 'cicilan', amount: 1200000, kind: 'out' },
  { id: 22, date: '2026-11-07', desc: 'Cicilan laptop',                    cat: 'cicilan', amount: 1000000, kind: 'out' },
  // November 2026: tabungan, total 2.000.000
  { id: 23, date: '2026-11-01', desc: 'Setor dana darurat',                cat: 'tabungan', amount: 1200000, kind: 'out' },
  { id: 24, date: '2026-11-01', desc: 'Setor liburan keluarga',            cat: 'tabungan', amount: 500000, kind: 'out' },
  { id: 25, date: '2026-11-01', desc: 'Setor DP motor',                    cat: 'tabungan', amount: 300000, kind: 'out' },
  // November 2026: lainnya, total 310.000
  { id: 26, date: '2026-11-06', desc: 'Potong rambut dan pulsa',           cat: 'lainnya', amount: 195000, kind: 'out' },
  { id: 27, date: '2026-11-19', desc: 'Hadiah ulang tahun tetangga',       cat: 'lainnya', amount: 115000, kind: 'out' },
  // Oktober 2026: pemasukan
  { id: 28, date: '2026-10-01', desc: 'Gaji Ayah',                         cat: 'income', amount: 8500000, kind: 'in' },
  { id: 29, date: '2026-10-05', desc: 'Gaji Ibu',                          cat: 'income', amount: 4000000, kind: 'in' },
  // Oktober 2026: belanja harian, total 2.980.000
  { id: 30, date: '2026-10-02', desc: 'Belanja pasar pagi',                cat: 'belanja', amount: 850000, kind: 'out' },
  { id: 31, date: '2026-10-11', desc: 'Belanja mingguan',                  cat: 'belanja', amount: 1090000, kind: 'out' },
  { id: 32, date: '2026-10-22', desc: 'Belanja bulanan',                   cat: 'belanja', amount: 1040000, kind: 'out' },
  // Oktober 2026: transport, total 1.150.000
  { id: 33, date: '2026-10-04', desc: 'Bensin mobil',                      cat: 'transport', amount: 650000, kind: 'out' },
  { id: 34, date: '2026-10-19', desc: 'Bensin motor dan parkir',           cat: 'transport', amount: 500000, kind: 'out' },
  // Oktober 2026: listrik dan air, total 720.000
  { id: 35, date: '2026-10-05', desc: 'Token listrik',                     cat: 'listrik', amount: 540000, kind: 'out' },
  { id: 36, date: '2026-10-08', desc: 'Tagihan air PDAM',                  cat: 'listrik', amount: 180000, kind: 'out' },
  // Oktober 2026: pendidikan anak, total 1.300.000
  { id: 37, date: '2026-10-03', desc: 'SPP sekolah anak',                  cat: 'pendidikan', amount: 850000, kind: 'out' },
  { id: 38, date: '2026-10-14', desc: 'Les dan buku',                      cat: 'pendidikan', amount: 450000, kind: 'out' },
  // Oktober 2026: kesehatan, total 380.000
  { id: 39, date: '2026-10-09', desc: 'Periksa dokter dan obat',           cat: 'kesehatan', amount: 380000, kind: 'out' },
  // Oktober 2026: hiburan, total 620.000
  { id: 40, date: '2026-10-10', desc: 'Jalan-jalan akhir pekan',            cat: 'hiburan', amount: 420000, kind: 'out' },
  { id: 41, date: '2026-10-17', desc: 'Langganan streaming',               cat: 'hiburan', amount: 200000, kind: 'out' },
  // Oktober 2026: cicilan, total 2.200.000
  { id: 42, date: '2026-10-01', desc: 'Cicilan motor',                     cat: 'cicilan', amount: 1200000, kind: 'out' },
  { id: 43, date: '2026-10-07', desc: 'Cicilan laptop',                    cat: 'cicilan', amount: 1000000, kind: 'out' },
  // Oktober 2026: tabungan, total 2.000.000
  { id: 44, date: '2026-10-01', desc: 'Setor tabungan keluarga',           cat: 'tabungan', amount: 2000000, kind: 'out' },
  // Oktober 2026: lainnya, total 260.000
  { id: 45, date: '2026-10-13', desc: 'Pulsa dan kebutuhan lain',          cat: 'lainnya', amount: 260000, kind: 'out' }
];

let GOALS = [
  { id: 'darurat', name: 'Dana Darurat',     target: 20000000, saved: 12400000, note: 'Enam bulan biaya hidup. Jaga-jaga kalau ada yang sakit atau motor rusak mendadak.' },
  { id: 'liburan', name: 'Liburan Keluarga', target: 8000000,  saved: 5250000,  note: 'Liburan ke pantai akhir tahun, berangkat bareng anak-anak.' },
  { id: 'motor',   name: 'DP Motor Baru',    target: 15000000, saved: 6800000,  note: 'Motor lama sudah sering mogok. Ganti sebelum makin parah dan makin mahal.' }
];

function catById(id) {
  return CATEGORIES.find(function (c) { return c.id === id; }) || null;
}

function monthTx(monthKey) {
  return TRANSACTIONS.filter(function (t) { return t.date.slice(0, 7) === monthKey; });
}

function monthIncome(monthKey) {
  return monthTx(monthKey).reduce(function (s, t) { return t.kind === 'in' ? s + t.amount : s; }, 0);
}

function monthExpense(monthKey) {
  return monthTx(monthKey).reduce(function (s, t) { return t.kind === 'out' ? s + t.amount : s; }, 0);
}

function categorySpent(monthKey) {
  const out = {};
  CATEGORIES.forEach(function (c) { out[c.id] = 0; });
  monthTx(monthKey).forEach(function (t) {
    if (t.kind === 'out' && out[t.cat] !== undefined) out[t.cat] += t.amount;
  });
  return out;
}

function totalBudget() {
  return CATEGORIES.reduce(function (s, c) { return s + c.budget; }, 0);
}

function sixMonths() {
  const rows = HISTORY.map(function (h) { return { short: h.short, income: h.income, expense: h.expense }; });
  rows.push({ short: 'Okt', income: monthIncome('2026-10'), expense: monthExpense('2026-10') });
  rows.push({ short: 'Nov', income: monthIncome('2026-11'), expense: monthExpense('2026-11') });
  return rows;
}

function fmtRp(n) {
  return 'Rp ' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function fmtShort(n) {
  if (n >= 1000000) {
    const v = n / 1000000;
    return 'Rp ' + (v % 1 === 0 ? v.toString() : v.toFixed(1).replace('.', ',')) + ' jt';
  }
  if (n >= 1000) return 'Rp ' + Math.round(n / 1000) + ' rb';
  return 'Rp ' + Math.round(n);
}

function fmtDate(iso) {
  const parts = iso.split('-');
  const day = parseInt(parts[2], 10);
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return day + ' ' + names[parseInt(parts[1], 10) - 1] + ' ' + parts[0];
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
