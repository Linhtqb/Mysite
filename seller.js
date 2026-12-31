const me = currentSeller();
if (!me) location.replace('register.html');

// Thu nhỏ ảnh trước khi lưu để tránh đầy bộ nhớ trình duyệt
async function shrink(file) {
  const img = await createImageBitmap(file), c = document.createElement('canvas');
  c.width = 500; c.height = Math.round(500 * img.height / img.width);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.8);
}

// Phí 5% của một đơn đã hoàn tất
function feeHtml(o) {
  if (!o.fee || o.status !== 'Hoàn tất') return o.fee ? `<span>Phí 5%: ${money(o.fee)} (nộp khi đơn hoàn tất)</span>` : '';
  if (DEMO_MODE && o.feeStatus !== 'paid') return `<span class="warn">Chưa trích được phí ${money(o.fee)}: ký quỹ không đủ.</span>`;
  if (o.feeStatus === 'paid') return `<span class="badge">Đã nộp phí ${money(o.fee)}</span>`;
  if (o.feeStatus === 'sent') return `<span class="badge off">Phí ${money(o.fee)}: chờ quản trị xác nhận</span>`;
  const a = load('owner', null);
  if (!a) return `<span class="warn">Phí ${money(o.fee)}: chủ website chưa cài đặt tài khoản nhận phí.</span>`;
  return `<span class="warn">Cần nộp phí <b>${money(o.fee)}</b> vào ${esc(a.bank)}, STK <b>${esc(a.account)}</b> (${esc(a.holder)}). Nội dung: <b>PHI ${o.code}</b></span><button data-fee="${o.code}">Tôi đã chuyển phí</button>`;
}

let editId = null; // id sản phẩm đang sửa, null = đang đăng mới

// Form sửa: chỉ ảnh đại diện, tên mặt hàng và giá
const editHtml = p => `<form id="edit"><h3>Sửa sản phẩm</h3><img class="qr" src="${esc(p.img)}" alt="${esc(p.name)}">
  <label>Ảnh đại diện mới (bỏ trống để giữ ảnh cũ)<input name="file" type="file" accept="image/*"></label>
  <label>Tên mặt hàng<input name="name" value="${esc(p.name)}" required></label>
  <label>Giá (₫)<input name="price" type="number" min="1000" step="1" value="${p.price}" required></label>
  <button>Lưu thay đổi</button><button type="button" class="btn alt" data-cancel="1">Hủy</button></form>`;

async function saveEdit(e) {
  e.preventDefault();
  const { file, name, price } = e.target.elements;
  const old = products().find(x => x.id === editId && x.seller === me.email);
  if (!old || !name.value.trim()) return;
  try {
    const item = { ...old, name: name.value.trim(), price: +price.value, img: file.files[0] ? await shrink(file.files[0]) : old.img };
    if (item.old <= item.price) delete item.old; // bỏ giá gạch ngang nếu không còn giảm giá
    if (!save('products', products().map(x => x.id === old.id ? item : x))) return;
    // Đổi tên thì quản trị phải xác nhận lại giấy chứng nhận
    if (item.name !== old.name) {
      const v = verified();
      delete v.products[old.id];
      save('verify', v);
    }
    editId = null;
    render();
  } catch { alert('Tệp ảnh không hợp lệ'); }
}

function render() {
  settleDemoFees();
  const mine = products().filter(p => p.seller === me.email);
  const orders = load('orders', []).filter(o => o.seller === me.email).reverse();
  app.innerHTML = `<h1>${esc(me.shop)}</h1><div class="row"><button id="out">Đăng xuất</button></div>
  <form id="add"><h3>Đăng sản phẩm</h3><label>Tên<input name="name" required></label><label>Xuất xứ<input name="origin" required></label>
  <label>Nhà sản xuất / trang trại<input name="producer" required></label><label>Mã lô<input name="lot" required></label>
  <label>Ngày thu hoạch / sản xuất<input name="date" type="date" required></label><label>Số giấy chứng nhận (nếu có)<input name="cert"></label>
  <label>Cơ quan cấp chứng nhận (nếu có)<input name="agency"></label>
  <label>Ảnh giấy chứng nhận (nếu có)<input name="certFile" type="file" accept="image/*"></label>
  <label>Giá (₫)<input name="price" type="number" min="1000" step="1000" required></label>
  <label>Danh mục<select name="cat">${CATEGORIES.map(c => `<option>${c}</option>`).join('')}</select></label>
  <label>Hình ảnh<input name="file" type="file" accept="image/*" required></label><button>Đăng bán</button></form>
  ${DEMO_MODE ? `<form id="dep"><h3>Ký quỹ (mô phỏng)</h3><p>Số dư ký quỹ: <b>${money(deposit(me.email))}</b><br>Đã nhận từ đơn trả trước: <b>${money(orders.filter(o => o.split).reduce((s, o) => s + o.total - o.fee, 0))}</b></p><label>Số tiền nộp thêm (₫)<input name="amount" type="number" min="1000" step="1000" required></label><button>Nộp ký quỹ</button></form>` : ''}
  <h2>Sản phẩm của tôi</h2><div class="scroll"><table>${mine.map(p => `<tr><td>${esc(p.name)}</td><td>${esc(p.origin)}</td><td>${money(p.price)}</td><td><button data-edit="${p.id}">Sửa</button> <button data-del="${p.id}">Xóa</button></td></tr>`).join('') || '<tr><td>Chưa có sản phẩm</td></tr>'}</table></div>
  <h2>Đánh giá của khách</h2><div class="box">${statsHtml(me.email)}</div>
  <h2>Đơn hàng</h2>${orders.map(o => `<div class="box"><b>${o.code} · ${money(o.total)}</b><span>${o.items.map(i => `${esc(i.name)} × ${i.qty}`).join(', ')}</span>
  <span>${esc(o.buyer.name)} – ${esc(o.buyer.phone)} – ${esc(o.buyer.address)}</span><span>${o.pay === 'cod' ? 'Trả khi nhận' : 'Trả trước'}: ${o.status}</span>
  ${feeHtml(o)}
  ${o.status === 'Hoàn tất' ? '' : `<button data-next="${o.code}">${o.status === 'Chờ xác nhận thanh toán' ? 'Đã nhận tiền' : 'Đã giao hàng'}</button>`}</div>`).join('') || '<p>Chưa có đơn.</p>'}`;

  const editing = mine.find(p => p.id === editId);
  if (editing) {
    document.getElementById('add').insertAdjacentHTML('beforebegin', editHtml(editing));
    document.getElementById('edit').onsubmit = saveEdit;
  } else editId = null;

  if (DEMO_MODE) document.getElementById('dep').onsubmit = e => {
    e.preventDefault();
    addDeposit(me.email, +e.target.elements.amount.value);
    render();
  };
  document.getElementById('out').onclick = () => { save('session', null); location.href = 'index.html'; };
  document.getElementById('add').onsubmit = async e => {
    e.preventDefault();
    const { file, certFile, price, ...p } = Object.fromEntries(new FormData(e.target));
    try {
      const item = { ...p, price: +price, id: 'p' + Date.now(), seller: me.email, img: await shrink(file), certImg: certFile.size ? await shrink(certFile) : '' };
      if (save('products', [...products(), item])) render();
    } catch { alert('Tệp ảnh không hợp lệ'); }
  };
}
app.onclick = e => {
  const { del, next, fee, edit, cancel } = e.target.dataset;
  if (edit) { editId = edit; render(); document.getElementById('edit').scrollIntoView({ behavior: 'smooth' }); }
  if (cancel) { editId = null; render(); }
  if (fee) { save('orders', load('orders', []).map(o => o.code === fee ? { ...o, feeStatus: 'sent' } : o)); render(); }
  if (del && confirm('Xóa sản phẩm này?')) { save('products', products().filter(p => !(p.id === del && p.seller === me.email))); render(); }
  if (next) {
    save('orders', load('orders', []).map(o => o.code !== next ? o : { ...o, status: o.status === 'Chờ xác nhận thanh toán' ? 'Chờ giao hàng' : 'Hoàn tất' }));
    render();
  }
};
function askTerms() {
  app.innerHTML = `<h1>Điều khoản mới</h1>${TERMS}<form id="ok">${AGREE}<button>Đồng ý</button></form>`;
  document.getElementById('ok').onsubmit = e => {
    e.preventDefault();
    me.agreedAt = new Date().toISOString();
    me.termsV = 2;
    if (save('sellers', load('sellers', []).map(s => s.email === me.email ? me : s))) render();
  };
}
if (me) me.termsV === 2 || me.demo ? render() : askTerms();
