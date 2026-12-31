// Dữ liệu mẫu (giá minh họa)
const CATEGORIES = ['Rau củ', 'Trái cây', 'Thịt', 'Hải sản', 'Đồ khô'];
const DEMO_SELLER = { email: 'demo@foodshop.vn', shop: 'FoodShop (mẫu)', bank: 'VCB', account: '0000000000', holder: 'TAI KHOAN DEMO', wallet: 'MoMo', phone: '0000000000', demo: true };
const SAMPLE = [
  ['Táo tươi', 'Trái cây', 'New Zealand', 125000, 'tao.jpg', 150000],
  ['Tôm hùm', 'Hải sản', 'Phú Yên, Việt Nam', 375000, 'tom.jpg'],
  ['Cà rốt hữu cơ', 'Rau củ', 'Đà Lạt, Việt Nam', 35000, 'carot.jpg'],
  ['Thịt bò bít tết', 'Thịt', 'Úc', 480000, 'bo.jpg'],
  ['Nấm hương khô', 'Đồ khô', 'Sa Pa, Việt Nam', 90000, 'kho.svg']
].map(([name, cat, origin, price, img, old], i) => ({ id: 'p' + i, name, cat, origin, price, old, img: '../images/' + img, seller: DEMO_SELLER.email }));
const DEMO_TRACE = { producer: 'Trang trại mẫu', lot: 'LO-MAU-001', date: '01/12/2026', cert: 'MAU-0000' };

const FEE_RATE = 0.05;
const TERMS = `<div class="box terms"><h3>Điều khoản thỏa thuận bán hàng</h3><ol>
<li>FoodShop thu phí <b>5% giá trị mỗi đơn hàng</b> bán được. Ví dụ: đơn 200.000 ₫ thì phí là 10.000 ₫.</li>
<li>Khách trả trước: website trích 5% phí, phần còn lại chuyển cho người bán.</li>
<li>Khách trả khi nhận hàng: người bán phải ký quỹ đủ trả phí; phí được trừ từ ký quỹ khi đơn hoàn tất.</li>
<li>Người bán chịu trách nhiệm về thông tin, xuất xứ và chất lượng sản phẩm mình đăng.</li></ol></div>`;
const AGREE = '<label class="radio"><input type="checkbox" name="agree" required>Tôi đã đọc và đồng ý với điều khoản, gồm phí 5% mỗi đơn hàng</label>';

// Chế độ demo: giao dịch được giả lập. Đổi thành false để tắt.
const DEMO_MODE = true;
