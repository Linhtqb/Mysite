// Lưu trữ (localStorage) và nghiệp vụ
const load = (k, d) => { try { return JSON.parse(localStorage.getItem('fs_' + k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem('fs_' + k, JSON.stringify(v)); return true; } catch { alert('Không lưu được (bộ nhớ đầy?)'); return false; } };
const products = () => load('products', SAMPLE);
const sellers = () => [DEMO_SELLER, ...load('sellers', [])];
const currentSeller = () => sellers().find(s => s.email === load('session', null));

function addToCart(id, n = 1) {
  const c = load('cart', {});
  c[id] = (c[id] || 0) + n;
  if (c[id] <= 0) delete c[id];
  save('cart', c);
}
const cartItems = () => Object.entries(load('cart', {}))
  .map(([id, qty]) => ({ ...products().find(p => p.id === id), qty })).filter(i => i.id);
const total = items => items.reduce((s, i) => s + i.price * i.qty, 0);

async function hash(text) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}

// Mỗi người bán nhận một đơn riêng để tiền về đúng tài khoản
function placeOrders(buyer, pay, method) {
  const items = cartItems();
  if (DEMO_MODE && pay === 'cod') {
    const short = [...new Set(items.map(i => i.seller))].find(e => e !== DEMO_SELLER.email && freeDeposit(e) < Math.round(total(items.filter(i => i.seller === e)) * FEE_RATE));
    if (short) { alert('Người bán chưa đủ ký quỹ để nhận đơn trả khi nhận hàng. Vui lòng chọn Trả trước.'); return []; }
  }
  const orders = [...new Set(items.map(i => i.seller))].map((seller, n) => {
    const list = items.filter(i => i.seller === seller);
    return {
      code: 'FS' + Date.now().toString(36).toUpperCase() + n, seller, buyer, pay,
      method: pay === 'cod' ? 'cod' : method, total: total(list),
      items: list.map(({ name, qty, price }) => ({ name, qty, price })),
      fee: seller === DEMO_SELLER.email ? 0 : Math.round(total(list) * FEE_RATE),
      status: pay === 'cod' ? 'Chờ giao hàng' : 'Chờ xác nhận thanh toán'
    };
  });
  if (!orders.length || !save('orders', [...load('orders', []), ...orders])) return [];
  save('cart', {});
  if (DEMO_MODE && pay !== 'cod') {
    const all = load('orders', []);
    orders.forEach(o => { if (o.seller !== DEMO_SELLER.email) { const x = all.find(y => y.code === o.code); o.split = x.split = true; o.status = x.status = 'Chờ giao hàng'; } });
    save('orders', all);
    settleDemoFees();
  }
  return orders;
}

// Ký quỹ của người bán (mô phỏng)
const deposit = email => load('deposit', {})[email] || 0;
const addDeposit = (email, n) => save('deposit', { ...load('deposit', {}), [email]: deposit(email) + n });
// Ký quỹ còn trống = số dư trừ phí của các đơn COD chưa thu
const freeDeposit = email => deposit(email) - load('orders', []).filter(o => o.seller === email && o.pay === 'cod' && o.feeStatus !== 'paid').reduce((s, o) => s + (o.fee || 0), 0);

// Demo: trả trước thì chia tiền ngay; đơn COD hoàn tất thì trừ phí từ ký quỹ
function settleDemoFees() {
  if (!DEMO_MODE) return;
  const orders = load('orders', []), list = load('ledger', []);
  let changed = false;
  orders.forEach(o => {
    if (o.seller === DEMO_SELLER.email || o.feeStatus === 'paid') return;
    o.fee = o.fee || Math.round(o.total * FEE_RATE);
    if (!o.split) {
      if (o.status !== 'Hoàn tất' || deposit(o.seller) < o.fee) return;
      addDeposit(o.seller, -o.fee);
    }
    o.feeStatus = 'paid';
    list.push({ date: new Date().toISOString(), amount: o.fee, note: `[Mô phỏng] Phí đơn ${o.code} (${o.seller}), ${o.split ? 'trích từ tiền khách trả' : 'trừ ký quỹ'}` });
    changed = true;
  });
  if (changed && save('ledger', list)) save('orders', orders);
}
