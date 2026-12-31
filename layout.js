// Thành phần dùng chung
const app = document.getElementById('app');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const money = n => n.toLocaleString('vi-VN') + ' ₫';

function header() {
  const n = cartItems().reduce((s, i) => s + i.qty, 0);
  document.querySelector('header').innerHTML = `<b>🥬 FoodShop</b>
    <nav><a href="index.html">Trang chủ</a><a href="index.html#sanpham">Sản phẩm</a><a href="index.html#khuyenmai">Khuyến mãi</a><a href="shops.html">Cửa hàng</a><a href="#lienhe">Liên hệ</a>
    <a href="${currentSeller() ? 'seller.html">Kênh người bán' : 'register.html">Đăng ký bán hàng'}</a></nav>
    <a href="cart.html">🛒 Giỏ hàng (${n})</a>`;
}
document.querySelector('footer').insertAdjacentHTML('beforeend', '<br><a href="admin.html" style="color:#ccc">Quản trị</a>');
header();

settleDemoFees();
if (DEMO_MODE) document.querySelector('header').insertAdjacentHTML('afterend', '<p class="warn" style="text-align:center;background:#fff3cd;margin:0;padding:8px"><b>Chế độ demo: giao dịch là giả lập, không chuyển tiền thật.</b></p>');
