function login() {
  const first = !load('admin', null);
  app.innerHTML = `<h1>Quản trị</h1><form id="f"><label>${first ? 'Tạo mật khẩu quản trị (từ 6 ký tự)' : 'Mật khẩu quản trị'}<input type="password" name="pw" minlength="6" required></label><button>Vào</button></form>`;
  document.getElementById('f').onsubmit = async e => {
    e.preventDefault();
    const h = await hash(e.target.elements.pw.value);
    if (first) save('admin', h);
    if (load('admin') !== h) return alert('Sai mật khẩu');
    render();
  };
}
// Sổ theo dõi tiền của website (ghi trên trình duyệt này, không nối với ngân hàng)
const ledger = () => load('ledger', []);
const addEntry = (amount, note) => save('ledger', [...ledger(), { date: new Date().toISOString(), amount, note }]);
function accountHtml() {
  const a = load('owner', {}), orders = load('orders', []), list = ledger();
  const sum = st => orders.filter(o => o.fee && o.status === 'Hoàn tất' && st.includes(o.feeStatus)).reduce((s, o) => s + o.fee, 0);
  let balance = 0;
  const rows = list.map(x => { balance += x.amount; return `<tr><td>${new Date(x.date).toLocaleString('vi-VN')}</td><td>${esc(x.note)}</td><td style="color:${x.amount > 0 ? '#1b5e20' : '#b71c1c'}">${x.amount > 0 ? '+' : ''}${money(x.amount)}</td><td>${money(balance)}</td></tr>`; }).reverse().join('');
  const field = (label, name) => `<label>${label}<input name="${name}" value="${esc(a[name] || '')}" required></label>`;
  const demo = !DEMO_MODE ? '' : `<h2>Đơn hàng và phí</h2><div class="scroll"><table><tr><th>Mã đơn</th><th>Người bán</th><th>Giá trị</th><th>Trạng thái</th><th>Phí</th></tr>${orders.map(o => `<tr><td>${o.code}</td><td>${o.seller === DEMO_SELLER.email ? 'Gian hàng mẫu (không tính phí)' : esc(o.seller)}</td><td>${money(o.total)}</td><td>${o.status}</td><td>${money(o.fee || 0)}</td></tr>`).join('') || '<tr><td colspan="5">Chưa có đơn hàng nào.</td></tr>'}</table></div>
  <div class="row"><button data-sim="1">Mô phỏng 1 đơn 200.000 ₫ đã hoàn tất</button></div>`;
  return demo + `<h2>Tài khoản nhận phí</h2><form id="owner">${field('Ngân hàng', 'bank')}${field('Số tài khoản', 'account')}${field('Chủ tài khoản', 'holder')}<button>Lưu tài khoản</button></form>
  <h2>Phí chờ xác nhận</h2>${orders.filter(o => o.feeStatus === 'sent').map(o => `<div class="box"><b>PHI ${o.code} · ${money(o.fee)}</b><span>${esc(o.seller)}</span><button data-paid="${o.code}">Đã nhận tiền</button><button class="alt btn" data-unpaid="${o.code}">Chưa nhận được</button></div>`).join('') || '<p>Không có khoản nào chờ xác nhận.</p>'}
  <h2>Biến động tài khoản website</h2>
  <p style="text-align:center"><span class="badge">Số dư theo sổ: ${money(balance)}</span><span class="badge off">Ký quỹ đang giữ: ${money(Object.values(load('deposit', {})).reduce((s, n) => s + n, 0))}</span><span class="badge off">Người bán chưa nộp: ${money(sum([undefined]))}</span><span class="badge gov">Chờ xác nhận: ${money(sum(['sent']))}</span></p>
  <div class="scroll"><table><tr><th>Thời gian</th><th>Nội dung</th><th>Số tiền</th><th>Số dư</th></tr>${rows || '<tr><td colspan="4">Chưa có giao dịch.</td></tr>'}</table></div>
  <form id="entry"><h3>Ghi khoản khác</h3><label>Số tiền (₫, số âm là chi ra)<input name="amount" type="number" step="1" required></label><label>Nội dung<input name="note" required></label><button>Ghi vào sổ</button></form>`;
}

function render() {
  settleDemoFees();
  const v = verified();
  const btn = (type, id, on) => `<button data-type="${type}" data-id="${esc(id)}">${on ? 'Thu hồi' : 'Xác nhận'}</button>`;
  const shops = sellers().filter(s => !s.demo), list = products().filter(p => shops.some(s => s.email === p.seller));
  app.innerHTML = `<h1>Quản trị: xác nhận</h1><p class="warn">Hãy đối chiếu giấy tờ với cơ quan cấp trước khi xác nhận.</p>
  <h2>Cửa hàng</h2>${shops.map(s => `<div class="box"><b>${esc(s.shop)}</b><span>${esc(s.email)} · ${esc(s.holder)} · ${esc(s.phone)}</span>${btn('shops', s.email, v.shops[s.email])}</div>`).join('') || '<p>Chưa có người bán đăng ký.</p>'}
  <h2>Giấy chứng nhận sản phẩm</h2>${list.map(p => `<div class="box"><b>${esc(p.name)}</b><span>Cơ quan cấp: ${esc(p.agency || 'thiếu')} · Số: ${esc(p.cert || 'thiếu')}</span>
  ${p.certImg ? `<img class="qr" src="${esc(p.certImg)}" alt="Giấy chứng nhận">` : ''}
  ${p.agency && p.cert && p.certImg ? btn('products', p.id, v.products[p.id]) : '<i>Chưa đủ giấy tờ để duyệt</i>'}</div>`).join('') || '<p>Chưa có sản phẩm.</p>'}` + accountHtml();
  document.getElementById('owner').onsubmit = e => {
    e.preventDefault();
    if (save('owner', Object.fromEntries(new FormData(e.target)))) { alert('Đã lưu tài khoản'); render(); }
  };
  document.getElementById('entry').onsubmit = e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    if (+d.amount) { addEntry(+d.amount, d.note); render(); }
  };
}
app.onclick = e => {
  const { type, id, paid, unpaid } = e.target.dataset;
  if (e.target.dataset.sim) {
    const s = sellers().find(x => !x.demo);
    if (!s) return alert('Hãy đăng ký một người bán trước.');
    save('orders', [...load('orders', []), { code: 'FS' + Date.now().toString(36).toUpperCase(), seller: s.email, buyer: { name: 'Khách mô phỏng', phone: '0000000000', address: 'Demo' }, pay: 'prepaid', method: 'bank', split: true, total: 200000, fee: 200000 * FEE_RATE, items: [{ name: 'Sản phẩm mô phỏng', qty: 1, price: 200000 }], status: 'Hoàn tất' }]);
    settleDemoFees();
    return render();
  }
  const code = paid || unpaid;
  if (code) {
    const orders = load('orders', []), o = orders.find(x => x.code === code);
    if (o && o.feeStatus === 'sent') {
      if (paid) { o.feeStatus = 'paid'; addEntry(o.fee, `Phí đơn ${o.code} (${o.seller})`); }
      else delete o.feeStatus;
      save('orders', orders);
    }
    return render();
  }
  if (!type) return;
  const v = verified();
  if (v[type][id]) delete v[type][id];
  else v[type][id] = type === 'products' ? { agency: products().find(p => p.id === id).agency } : true;
  save('verify', v); render();
};
login();
