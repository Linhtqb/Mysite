function render() {
  const items = cartItems();
  app.innerHTML = `<h1>Giỏ hàng</h1>` + (items.length ? `<div class="scroll"><table><tr><th>Sản phẩm</th><th>Đơn giá</th><th>Số lượng</th><th>Thành tiền</th></tr>
    ${items.map(i => `<tr><td>${esc(i.name)}</td><td>${money(i.price)}</td><td><button data-id="${i.id}" data-n="-1">−</button> ${i.qty} <button data-id="${i.id}" data-n="1">+</button></td><td>${money(i.price * i.qty)}</td></tr>`).join('')}
    </table></div><h2>Tổng: ${money(total(items))}</h2><div class="row"><a class="btn" href="checkout.html">Đặt hàng</a></div>` : '<p>Giỏ hàng đang trống. <a href="index.html">Mua hàng</a></p>');
  header();
}
app.onclick = e => { const d = e.target.dataset; if (d.id) { addToCart(d.id, +d.n); render(); } };
render();
