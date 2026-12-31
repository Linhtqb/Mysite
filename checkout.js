function payInfo(o) {
  const s = sellers().find(x => x.email === o.seller);
  const head = `<h3>Đơn ${o.code} · ${esc(s.shop)}</h3><p>Số tiền: <b>${money(o.total)}</b></p>`;
  if (o.method === 'cod') return head + '<p>Bạn thanh toán khi nhận hàng.</p>';
  if (o.split) return head + `<p><b>[Mô phỏng] Đã thanh toán.</b><br>Phí website 5%: ${money(o.fee)}<br>Chuyển cho người bán: ${money(o.total - o.fee)}</p>`;
  const warn = s.demo ? '<p class="warn"><b>Gian hàng mẫu: KHÔNG chuyển tiền thật.</b></p>' : '';
  const note = `<p>Nội dung chuyển: <b>${o.code}</b></p>`;
  if (o.method === 'wallet') return head + warn + `<p>Ví ${esc(s.wallet)}: <b>${esc(s.phone)}</b></p>` + note;
  const bank = `<p>Ngân hàng ${esc(s.bank)} – STK <b>${esc(s.account)}</b><br>Chủ TK: ${esc(s.holder)}</p>`;
  if (o.method === 'bank') return head + warn + bank + note;
  const url = `https://img.vietqr.io/image/${encodeURIComponent(s.bank)}-${encodeURIComponent(s.account)}-compact2.png?amount=${o.total}&addInfo=${o.code}`;
  return head + warn + `<img class="qr" src="${url}" alt="Mã VietQR (cần có Internet)">` + bank + note;
}

if (!cartItems().length) app.innerHTML = '<h1>Thanh toán</h1><p>Giỏ hàng đang trống. <a href="index.html">Mua hàng</a></p>';
else {
  app.innerHTML = `<h1>Thanh toán</h1><form id="f"><p>${cartItems().map(i => `${esc(i.name)} × ${i.qty}`).join('<br>')}<br><b>Tổng: ${money(total(cartItems()))}</b></p>
  <label>Họ tên<input name="name" required></label><label>Số điện thoại<input name="phone" required pattern="0[0-9]{9}"></label><label>Địa chỉ nhận hàng<input name="address" required></label>
  <label class="radio"><input type="radio" name="pay" value="cod" checked>Nhận hàng rồi trả tiền</label>
  <label class="radio"><input type="radio" name="pay" value="prepaid">Trả trước</label>
  <label id="m" hidden>Cách thanh toán<select name="method"><option value="bank">Tài khoản ngân hàng</option><option value="wallet">Ví điện tử</option><option value="qr">Mã QR</option></select></label>
  <button>Xác nhận đặt hàng</button></form>`;
  const f = document.getElementById('f');
  f.onchange = () => { document.getElementById('m').hidden = f.elements.pay.value !== 'prepaid'; };
  f.onsubmit = e => {
    e.preventDefault();
    const { pay, method, ...buyer } = Object.fromEntries(new FormData(f));
    const orders = placeOrders(buyer, pay, method);
    if (!orders.length) return;
    app.innerHTML = '<h1>Đặt hàng thành công</h1>' + orders.map(o => `<div class="box">${payInfo(o)}</div>`).join('');
    header();
  };
}
