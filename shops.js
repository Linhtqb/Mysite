function render() {
  const list = [...sellers()].sort((a, b) => shopStats(b.email).avg - shopStats(a.email).avg);
  app.innerHTML = `<h1>Đánh giá cửa hàng</h1><div class="grid">${list.map(s => `<div class="card"><h3>${esc(s.shop)}</h3>${statsHtml(s.email)}</div>`).join('')}</div>
  <form id="rv"><h3>Gửi đánh giá</h3><label>Mã đơn hàng<input name="code" required></label><label>Số điện thoại đặt hàng<input name="phone" required></label>
  <label>Số sao<select name="stars">${[5, 4, 3, 2, 1].map(n => `<option>${n}</option>`).join('')}</select></label>
  <label>Nhận xét<input name="text" maxlength="300"></label><button>Gửi</button><p id="msg" class="warn"></p></form>`;
  document.getElementById('rv').onsubmit = e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    const err = addReview(d.code, d.phone, +d.stars, d.text);
    if (err) document.getElementById('msg').textContent = err; else { render(); alert('Cảm ơn bạn đã đánh giá!'); }
  };
}
render();
