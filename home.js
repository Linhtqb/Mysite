// category.html?cat=... là trang của từng loại; index.html chỉ hiện hàng mới
const cat = new URLSearchParams(location.search).get('cat') || '';
let q = '';
// Mã sản phẩm là 'p' + thời điểm đăng (mili giây); hàng mẫu p0–p4 luôn là hàng cũ
const isNew = p => Date.now() - Number(p.id.slice(1)) < 24 * 60 * 60 * 1000;
const nav = `<div class="row"><a class="btn" href="index.html">Mới trong 24h</a> ${CATEGORIES.map(c => `<a class="btn${c === cat ? ' alt' : ''}" href="category.html?cat=${encodeURIComponent(c)}">${c}</a>`).join(' ')}</div>`;
app.innerHTML = `${cat ? '' : '<div class="banner"><h1>Thực phẩm tươi giao mỗi ngày</h1><p>Sống khỏe với thực phẩm sạch</p><a class="btn alt" href="#sanpham">Mua ngay</a></div>'}
<h2>Danh mục</h2>${nav}<h2 id="sanpham">${cat ? esc(cat) : 'Sản phẩm hôm nay'}</h2><p id="khuyenmai"></p><input id="q" placeholder="Tìm theo tên hoặc xuất xứ..."><br><br><div class="grid" id="list"></div>`;

function render() {
  const sale = location.hash === '#khuyenmai';
  const list = products().filter(p => (sale ? p.old : cat ? p.cat === cat && !isNew(p) : q || isNew(p)) && (p.name + ' ' + p.origin).toLowerCase().includes(q));
  document.getElementById('list').innerHTML = list.map(p => `<div class="card"><img src="${esc(p.img)}" alt="${esc(p.name)}">
    <h3>${esc(p.name)}</h3><p>Xuất xứ: ${esc(p.origin)}</p><p>${p.old ? `<s>${money(p.old)}</s> ` : ''}<b>${money(p.price)}</b></p>
    ${badges(p)}<p>${ratingText(p.seller)}</p><p><a href="product.html?id=${p.id}">🔍 Kiểm tra xuất xứ</a></p><button data-add="${p.id}">Thêm vào giỏ</button> <button class="cat" data-buy="${p.id}">Mua ngay</button></div>`).join('') || `<p>${cat ? 'Chưa có sản phẩm nào đăng quá 24 giờ trong mục này.' : 'Chưa có sản phẩm mới trong 24 giờ qua.'}</p>`;
}
app.onclick = e => {
  const d = e.target.dataset;
  if (d.add) { addToCart(d.add); header(); }
  if (d.buy) { addToCart(d.buy); location.href = 'checkout.html'; }
};
document.getElementById('q').oninput = e => { q = e.target.value.toLowerCase(); render(); };
onhashchange = render;
setInterval(render, 60000);
render();
