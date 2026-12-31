const input = (label, name, extra = '') => `<label>${label}<input name="${name}" required ${extra}></label>`;
app.innerHTML = `<h1>Đăng ký bán hàng</h1><form id="reg">
${input('Tên gian hàng', 'shop')}${input('Email', 'email', 'type="email"')}${input('Mật khẩu (từ 6 ký tự)', 'password', 'type="password" minlength="6"')}
<h3>Tài khoản nhận tiền</h3>
<label>Ngân hàng<select name="bank">${['VCB', 'BIDV', 'ICB', 'VBA', 'MB', 'TCB', 'ACB'].map(b => `<option>${b}</option>`).join('')}</select></label>
${input('Số tài khoản', 'account', 'pattern="[0-9]{6,19}"')}${input('Chủ tài khoản', 'holder')}
<label>Ví điện tử<select name="wallet"><option>MoMo</option><option>ZaloPay</option><option>ViettelPay</option></select></label>
${input('Số điện thoại ví', 'phone', 'pattern="0[0-9]{9}"')}${TERMS}${AGREE}<button>Đăng ký</button></form>
<h2>Đã có tài khoản? Đăng nhập</h2><form id="login">${input('Email', 'email', 'type="email"')}${input('Mật khẩu', 'password', 'type="password"')}<button>Đăng nhập</button></form>`;

const enter = email => { save('session', email); location.href = 'seller.html'; };
const read = f => { const d = Object.fromEntries(new FormData(f)); d.email = d.email.toLowerCase(); return d; };
document.getElementById('reg').onsubmit = async e => {
  e.preventDefault();
  const { password, agree, ...s } = read(e.target);
  s.agreedAt = new Date().toISOString();
  s.termsV = 2;
  if (sellers().some(x => x.email === s.email)) return alert('Email đã được đăng ký');
  s.pass = await hash(password);
  if (save('sellers', [...load('sellers', []), s])) enter(s.email);
};
document.getElementById('login').onsubmit = async e => {
  e.preventDefault();
  const d = read(e.target), pass = await hash(d.password);
  if (!sellers().some(s => s.email === d.email && s.pass === pass)) return alert('Sai email hoặc mật khẩu');
  enter(d.email);
};
