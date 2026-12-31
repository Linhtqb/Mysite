// Xuất xứ và đánh giá cửa hàng
const reviews = () => load('reviews', []);
function shopStats(email) {
  const list = reviews().filter(r => r.seller === email);
  return { list, count: list.length, avg: list.length ? list.reduce((s, r) => s + r.stars, 0) / list.length : 0,
    byStar: [5, 4, 3, 2, 1].map(n => [n, list.filter(r => r.stars === n).length]) };
}
const ratingText = email => { const s = shopStats(email); return s.count ? `★ ${s.avg.toFixed(1)}/5 (${s.count} đánh giá)` : 'Chưa có đánh giá'; };
function statsHtml(email) {
  const s = shopStats(email);
  return `<p><b>${ratingText(email)}</b></p>` + s.byStar.map(([n, c]) => `<div>${n} ★ <meter max="${s.count || 1}" value="${c}"></meter> ${c}</div>`).join('') +
    s.list.slice(-5).reverse().map(r => `<p>${'★'.repeat(r.stars)} ${esc(r.text)}</p>`).join('');
}
// Chỉ đơn đã hoàn tất, đúng số điện thoại, chưa đánh giá mới được gửi
function addReview(code, phone, stars, text) {
  const o = load('orders', []).find(x => x.code === code.trim().toUpperCase() && x.buyer.phone === phone.trim());
  if (!o) return 'Không tìm thấy đơn hàng với mã và số điện thoại này.';
  if (o.status !== 'Hoàn tất') return 'Chỉ đánh giá được khi đơn đã hoàn tất.';
  if (reviews().some(r => r.code === o.code)) return 'Đơn này đã được đánh giá.';
  if (!(stars >= 1 && stars <= 5)) return 'Số sao không hợp lệ.';
  save('reviews', [...reviews(), { code: o.code, seller: o.seller, stars, text }]);
  return '';
}

// Xác nhận của quản trị: chỉ trang admin ghi dữ liệu này
const verified = () => load('verify', { shops: {}, products: {} });
function badges(p) {
  const s = sellers().find(x => x.email === p.seller), v = verified(), c = v.products[p.id];
  return `<p>🏪 <b>${esc(s.shop)}</b></p>` +
    (v.shops[p.seller] ? '<span class="badge">✔ Cửa hàng được quản trị xác nhận</span>' : `<span class="badge off">${s.demo ? 'Gian hàng mẫu' : 'Cửa hàng chưa xác nhận'}</span>`) +
    (c ? `<span class="badge gov">📜 Đã kiểm tra giấy chứng nhận của ${esc(c.agency)}</span>` : '');
}
