const p = products().find(x => x.id === new URLSearchParams(location.search).get('id'));
if (!p) app.innerHTML = '<p>Không tìm thấy sản phẩm.</p>';
else {
  const s = sellers().find(x => x.email === p.seller);
  const t = s.demo ? DEMO_TRACE : p;
  const rows = [['Xuất xứ', p.origin], ['Nhà sản xuất / trang trại', t.producer], ['Mã lô', t.lot], ['Ngày thu hoạch / sản xuất', t.date], ['Số giấy chứng nhận', t.cert], ['Cơ quan cấp', t.agency]];
  const full = t.producer && t.lot && t.date && t.cert;
  app.innerHTML = `<h1>${esc(p.name)}</h1><div class="box"><img class="qr" src="${esc(p.img)}" alt="${esc(p.name)}"><b>${money(p.price)}</b><div>${badges(p)}</div>
  <h3>Kiểm tra xuất xứ</h3>${s.demo ? '<p class="warn">DỮ LIỆU MẪU, không phải chứng nhận thật.</p>' : ''}
  <table>${rows.map(([k, v]) => `<tr><th>${k}</th><td>${esc(v || 'Chưa cung cấp')}</td></tr>`).join('')}</table>
  <p>${full ? 'Người bán đã khai đủ thông tin.' : 'Thông tin còn thiếu.'} ${verified().products[p.id] ? 'Quản trị FoodShop đã kiểm tra giấy chứng nhận.' : 'Quản trị FoodShop chưa kiểm tra giấy tờ.'}</p>
  ${t.certImg ? `<img class="qr" src="${esc(t.certImg)}" alt="Ảnh giấy chứng nhận">` : ''}
  <button id="add">Thêm vào giỏ</button></div>
  <div class="box"><h3>Đánh giá cửa hàng ${esc(s.shop)}</h3>${statsHtml(s.email)}<a href="shops.html">Xem thống kê các cửa hàng và gửi đánh giá</a></div>`;
  document.getElementById('add').onclick = () => { addToCart(p.id); header(); };
}
