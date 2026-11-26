// DompetKeluarga: router hash dan semua interaksi.
// Halaman dirender ulang dari data.js setiap kali data berubah, jadi angka
// di layar selalu hasil hitung terbaru, bukan angka yang diketik di HTML.

const ROUTES = {
  '': viewDashboard,
  'transaksi': viewTransaksi,
  'anggaran': viewAnggaran,
  'tujuan': viewTujuan,
  'laporan': viewLaporan,
  'kalkulator': viewKalkulator
};

const NAV = [
  { hash: '#/', label: 'Dashboard' },
  { hash: '#/transaksi', label: 'Transaksi' },
  { hash: '#/anggaran', label: 'Anggaran' },
  { hash: '#/tujuan', label: 'Tujuan Tabungan' },
  { hash: '#/laporan', label: 'Laporan' },
  { hash: '#/kalkulator', label: 'Kalkulator' }
];

const state = { month: '2026-11', q: '', sort: 'date-desc', editId: null };
let nextId = 100;

function currentRoute() {
  const hash = window.location.hash || '#/';
  return hash.replace(/^#\//, '').replace(/\/$/, '');
}

function render() {
  const route = currentRoute();
  const view = ROUTES[route] || viewDashboard;
  document.getElementById('app').innerHTML = view(state);
  document.querySelectorAll('nav.main-nav a').forEach(function (a) {
    const target = a.getAttribute('href').replace(/^#\//, '').replace(/\/$/, '');
    if (target === route) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  window.scrollTo(0, 0);
}

function note(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function monthName(key) {
  return key === '2026-11' ? 'November 2026' : 'Oktober 2026';
}

function bindEvents() {
  document.addEventListener('click', function (ev) {
    const del = ev.target.closest('[data-del]');
    if (del) {
      const id = parseInt(del.getAttribute('data-del'), 10);
      const t = TRANSACTIONS.find(function (x) { return x.id === id; });
      TRANSACTIONS = TRANSACTIONS.filter(function (x) { return x.id !== id; });
      if (state.editId === id) state.editId = null;
      render();
      if (t) note('tx-note', 'Transaksi "' + t.desc + '" sudah dihapus.');
      return;
    }
    const edit = ev.target.closest('[data-edit]');
    if (edit) {
      state.editId = parseInt(edit.getAttribute('data-edit'), 10);
      render();
      return;
    }
    const budgetBtn = ev.target.closest('[data-budget]');
    if (budgetBtn) {
      const catId = budgetBtn.getAttribute('data-budget');
      const input = document.getElementById('budget-' + catId);
      const value = parseInt(input.value, 10);
      const cat = catById(catId);
      if (cat && Number.isFinite(value) && value >= 0) {
        cat.budget = value;
        render();
      }
      return;
    }
    const fundBtn = ev.target.closest('[data-fund]');
    if (fundBtn) {
      const goalId = fundBtn.getAttribute('data-fund');
      const input = document.getElementById('fund-' + goalId);
      const value = parseInt(input.value, 10);
      const goal = GOALS.find(function (g) { return g.id === goalId; });
      if (goal && Number.isFinite(value) && value > 0) {
        goal.saved += value;
        TRANSACTIONS.push({
          id: nextId++, date: '2026-11-26', desc: 'Setor ' + goal.name.toLowerCase(),
          cat: 'tabungan', amount: value, kind: 'out'
        });
        render();
      }
      return;
    }
    if (ev.target.id === 'tx-cancel') {
      state.editId = null;
      render();
    }
  });

  document.addEventListener('input', function (ev) {
    if (ev.target.id === 'f-month') { state.month = ev.target.value; state.editId = null; render(); }
    if (ev.target.id === 'f-q') { state.q = ev.target.value; render(); const q = document.getElementById('f-q'); q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
    if (ev.target.id === 'f-sort') { state.sort = ev.target.value; render(); }
  });

  document.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (ev.target.id === 'tx-form') {
      const date = document.getElementById('tx-date').value;
      const desc = document.getElementById('tx-desc').value.trim();
      const cat = document.getElementById('tx-cat').value;
      const amount = parseInt(document.getElementById('tx-amount').value, 10);
      const kind = document.getElementById('tx-kind').value;
      if (!date || !desc || !Number.isFinite(amount) || amount <= 0) {
        note('tx-note', 'Isi tanggal, keterangan, dan jumlah yang benar dulu.');
        return;
      }
      if (state.editId) {
        const t = TRANSACTIONS.find(function (x) { return x.id === state.editId; });
        if (t) { t.date = date; t.desc = desc; t.cat = cat; t.amount = amount; t.kind = kind; }
        state.editId = null;
        render();
        note('tx-note', 'Transaksi sudah diubah. Total di semua halaman ikut berubah.');
      } else {
        TRANSACTIONS.push({ id: nextId++, date: date, desc: desc, cat: cat, amount: amount, kind: kind });
        render();
        note('tx-note', 'Transaksi "' + desc + '" sudah ditambah ke ' + monthName(date.slice(0, 7)) + '.');
      }
      return;
    }
    if (ev.target.id === 'goal-form') {
      const name = document.getElementById('goal-name').value.trim();
      const target = parseInt(document.getElementById('goal-target').value, 10);
      const saved = parseInt(document.getElementById('goal-saved').value, 10) || 0;
      if (!name || !Number.isFinite(target) || target <= 0) {
        note('goal-note', 'Isi nama tujuan dan target yang benar dulu.');
        return;
      }
      GOALS.push({ id: 'g' + nextId++, name: name, target: target, saved: saved, note: 'Tujuan baru keluarga Pratama.' });
      render();
      note('goal-note', 'Tujuan "' + name + '" sudah dibuat.');
      return;
    }
    if (ev.target.id === 'calc-save') {
      const target = parseInt(document.getElementById('cs-target').value, 10);
      const saved = parseInt(document.getElementById('cs-saved').value, 10) || 0;
      const monthly = parseInt(document.getElementById('cs-monthly').value, 10);
      const out = document.getElementById('cs-result');
      if (!Number.isFinite(target) || !Number.isFinite(monthly) || monthly <= 0 || target <= 0) {
        out.textContent = 'Isi target dan setoran tiap bulan yang benar dulu.';
        return;
      }
      const rest = target - saved;
      if (rest <= 0) {
        out.textContent = 'Target sudah tercapai. Terkumpul ' + fmtRp(saved) + ' dari target ' + fmtRp(target) + '.';
        return;
      }
      const months = Math.ceil(rest / monthly);
      const finish = new Date(2026, 10 + months, 1);
      const names = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
      out.textContent = 'Kurang ' + fmtRp(rest) + '. Dengan setoran ' + fmtRp(monthly) + ' sebulan, target tercapai dalam ' + months + ' bulan, sekitar ' + names[finish.getMonth()] + ' ' + finish.getFullYear() + '.';
      return;
    }
    if (ev.target.id === 'calc-split') {
      const income = parseInt(document.getElementById('cp-income').value, 10);
      const out = document.getElementById('cp-result');
      if (!Number.isFinite(income) || income <= 0) {
        out.innerHTML = '<p>Isi pemasukan sebulan yang benar dulu.</p>';
        return;
      }
      out.innerHTML = '<p>Kebutuhan 50%: <strong>' + fmtRp(income * 0.5) + '</strong> untuk belanja, listrik, transport, SPP, dan cicilan.</p>'
        + '<p>Keinginan 30%: <strong>' + fmtRp(income * 0.3) + '</strong> untuk hiburan, jajan, dan langganan.</p>'
        + '<p>Tabungan 20%: <strong>' + fmtRp(income * 0.2) + '</strong> disisihkan di awal bulan, bukan sisa kalau ada.</p>';
      return;
    }
  });
}

window.addEventListener('hashchange', render);
bindEvents();
render();
