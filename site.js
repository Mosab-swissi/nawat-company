(() => {
const C = window.NAWAT, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)]
const store = { get: (k) => { try { return localStorage.getItem(k) } catch { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch {} } }
const short = (n) => n.toLocaleString('en-US', { maximumFractionDigits: 2 })
let en = (new URLSearchParams(location.search).get('lang') || store.get('nawat_lang')) === 'en'
const L = (ar, e) => (en ? e : ar)
const money = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const icon = { check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>', plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>' }

/* ── the till ── */
const goods = [['water', 'مياه', 'Water', 1.5], ['dates', 'دقلة نور', 'Dates', 18], ['tea', 'شاي أخضر', 'Green tea', 9], ['oil', 'زيت زيتون', 'Olive oil', 32], ['milk', 'حليب', 'Milk', 5.5], ['tuna', 'تونة', 'Tuna', 7.5], ['coffee', 'قهوة', 'Coffee', 14], ['cheese', 'جبنة', 'Cheese', 16]]
const cart = new Map([['dates', 1]]); let inv = 1042, today = 1284.5, waiting = [], online = true, said = 'live'
const cartTotal = () => [...cart].reduce((t, [k, q]) => t + goods.find((g) => g[0] === k)[3] * q, 0)
function drawGoods() { $('#goods').innerHTML = goods.map(([k, a, e, p]) => `<button type="button" data-k="${k}">${svg(k)}<b>${L(a, e)}</b><bdi>${money(p)}</bdi></button>`).join('') }
function drawCart(fresh) {
  const ul = $('#lines')
  ul.innerHTML = cart.size ? [...cart].map(([k, q]) => { const g = goods.find((x) => x[0] === k); return `<li${k === fresh ? '' : ' style="animation:none"'}><span>${L(g[1], g[2])}</span><bdi>${q} ×</bdi><bdi>${money(g[3] * q)}</bdi></li>` }).join('') : `<li class="empty">${said === 'live' && inv === 1042 ? L('اضغط على صنف من الرف.', 'Tap a product on the shelf.') : L('تمت. الزبون اللي بعده؟', 'Done. Next customer?')}</li>`
  $('#total').textContent = money(cartTotal()); $('#inv').textContent = '#' + inv; $('#pay').disabled = !cart.size
}
function drawState() {
  $('#state').textContent = { live: L('متزامن. كل بيعة توصلك في لحظتها.', 'In sync. Every sale arrives as it happens.'), sold: L('وصلتك بيعة جديدة.', 'A new sale just arrived.'), off: L('المحل يبيع عادي. الأرقام توصل لما يرجع النت.', 'The shop keeps selling. Figures arrive when the internet is back.'), wait: L(`${waiting.length} ${waiting.length === 1 ? 'فاتورة محفوظة' : 'فواتير محفوظة'} على كمبيوتر المحل، وما ضاع شي.`, `${waiting.length} ${waiting.length === 1 ? 'invoice is' : 'invoices are'} safe on the shop computer.`), back: L('رجع النت، ووصل كل شي.', 'The internet is back, and everything arrived.') }[said]
}
let raf
function count(to) { const from = today, at = performance.now(); today = to; cancelAnimationFrame(raf); if (matchMedia('(prefers-reduced-motion:reduce)').matches) { $('#today').textContent = money(to); counter3d?.phone(phoneNow()); return } const step = (t) => { const k = Math.min(1, (t - at) / 700), v = 1 - Math.pow(1 - k, 4); $('#today').textContent = money(from + (to - from) * v); if (k < 1) raf = requestAnimationFrame(step); else counter3d?.phone(phoneNow()) }; raf = requestAnimationFrame(step) }
$('#goods').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k; if (!cart.has(k) && cart.size >= 6) return; const isNew = !cart.has(k); cart.set(k, Math.min(99, (cart.get(k) || 0) + 1)); drawCart(isNew ? k : '') })
$('#pay').addEventListener('click', () => { const t = cartTotal(); lastSold = [new Map(cart), inv]; cart.clear(); inv++; if (online) { said = 'sold'; count(today + t) } else { waiting.push(t); said = 'wait' } drawCart(); drawState(); setSale(); counter3d?.print(lastSale); if (!online) counter3d?.phone(phoneNow()) })
$('#wire').addEventListener('click', () => { online = !online; $('#wire').setAttribute('aria-checked', online); if (online) { said = waiting.length ? 'back' : 'live'; count(today + waiting.reduce((a, b) => a + b, 0)); waiting = [] } else said = 'off'; drawState(); counter3d?.phone(phoneNow()) })

/* ── the counter in 3D: a picture first; the live one loads after the page is ready, where the device can draw it ── */
let counter3d = null, lastSold = [new Map([['dates', 1], ['oil', 1], ['tea', 2]]), 1041], lastSale = null
const priceOf = (k) => goods.find((g) => g[0] === k)
function setSale() {
  const [sold, no] = lastSold, all = [...sold]
  lastSale = { dir: en ? 'ltr' : 'rtl', shop: L('بقالة الواحة', 'Oasis Grocery'), no: '#' + no, thanks: L('شكرًا لزيارتكم', 'Thank you'),
    lines: all.map(([k, q]) => [L(priceOf(k)[1], priceOf(k)[2]) + (q > 1 ? ' ×' + q : ''), money(priceOf(k)[3] * q)]),
    sum: [L('الإجمالي', 'Total'), money(all.reduce((t, [k, q]) => t + priceOf(k)[3] * q, 0))] }
}
const phoneNow = () => ({ dir: en ? 'ltr' : 'rtl', label: L('مبيعات اليوم', 'Sold today'), value: money(today), on: online, state: online ? L('وصلت توا', 'Up to date') : waiting.length ? L('في انتظار النت', 'Waiting for the net') : L('النت مقطوع', 'Internet is down') })
async function startCounter() {
  const box = $('#scene'), q = new URLSearchParams(location.search)
  if (q.has('no3d') || matchMedia('(prefers-reduced-motion:reduce)').matches || navigator.connection?.saveData) return
  try {
    const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src })
    const [{ mount }, screen, mark] = await Promise.all([import('./counter3d.js'), load('media/app-pos.webp'), load('media/nawat-mark.png'), document.fonts?.load('700 40px Alexandria', 'نواة 0')])
    setSale()
    counter3d = mount(box, { screen, mark, receipt: lastSale, phone: phoneNow(), lost: () => box.classList.remove('live') })
    if (counter3d) { box.classList.add('live'); setTimeout(() => counter3d.intro(), 1500) }
  } catch { /* the picture stays */ }
}

/* ── the day ── */
$('#hours').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) hour(b) })
$('#hours').addEventListener('keydown', (e) => { const list = $$('#hours button'), i = list.indexOf(document.activeElement), d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d && list[i + d]) { e.preventDefault(); list[i + d].focus(); hour(list[i + d]) } })
function hour(b) { $$('#hours button').forEach((x) => x.setAttribute('aria-selected', x === b)); const img = $('#shot'); $('.screen').classList.toggle('tall', 'tall' in b.dataset); img.src = `media/${b.dataset.shot}.webp`; img.alt = $('b', b).textContent }

/* ── trades: only what the program does today ── */
const trades = [
  ['بقالة وسوبرماركت', 'Grocery', [['الميزان', 'Scales', 'ملصق الميزان ينقرا بالباركود، والوزن والسعر ينزلوا وحدهم.', 'A scale label is read by barcode; weight and price fill in by themselves.'], ['الصلاحية', 'Expiry', 'دفعات بتاريخ انتهاء، وقائمة بالقريب من الانتهاء.', 'Batches with expiry dates, and a list of what runs out soon.'], ['النواقص', 'Shortages', 'حد أدنى لكل صنف، وأمر شراء جاهز للمورد.', 'A minimum for each item and a purchase order ready for the supplier.']]],
  ['هواتف وإلكترونيات', 'Phones & electronics', [['IMEI', 'IMEI', 'رقم كل جهاز محفوظ في فاتورته، وتلقاه بيه وقت الضمان.', 'Each device number is kept on its invoice, so you find it when a claim comes.'], ['الصيانة', 'Repairs', 'استلام الجهاز، عربون، حالة، ورسالة واتساب لما يجهز.', 'Take the device in, a deposit, its status, and a WhatsApp message when it is ready.'], ['الدولار', 'Dollar prices', 'أسعار بالدولار تتبع سعر الصرف اللي تحدده.', 'Dollar prices follow the exchange rate you set.']]],
  ['ملابس وأحذية', 'Clothing', [['المقاس واللون', 'Size and colour', 'صنف واحد بكل مقاساته، والكاشير يختار.', 'One product with all its sizes; the cashier picks.'], ['العروض', 'Offers', 'تخفيض بنسبة أو مبلغ، ونقاط للزبون الدايم.', 'Percent or fixed discounts, and points for regulars.'], ['الاسترجاع', 'Returns', 'ترجيع كامل أو قطعة وحدة، والمخزون يرجع وحده.', 'Return everything or one piece; stock goes back by itself.']]],
  ['صيدلية', 'Pharmacy', [['شريط وعلبة', 'Strip and box', 'نفس الدواء بسعرين وباركودين.', 'The same medicine with two prices and two barcodes.'], ['الصلاحية', 'Expiry', 'كل دفعة بتاريخها، والمنتهي يبان في المراجعة.', 'Every batch has its date, and expired stock shows up for review.'], ['الموردين', 'Suppliers', 'فواتيرهم والباقي لهم في كشف واحد.', 'Their invoices and what you owe on one statement.']]],
  ['جملة', 'Wholesale', [['كرتونة وقطعة', 'Carton and piece', 'سعر وباركود للكرتونة، والمخزون يتحسب بالقطعة.', 'A price and barcode for the carton; stock counts in pieces.'], ['عرض سعر', 'Quotations', 'اطبع عرض سعر من السلة بدون ما ينقص المخزون.', 'Print a quotation from the cart without touching stock.'], ['الآجل', 'Credit', 'سقف دين لكل زبون، وكشف حساب يتبعت.', 'A credit limit per customer and a statement you can send.']]],
  ['مطعم ومقهى', 'Restaurant & café', [['الطاولات', 'Tables', 'طلب لكل طاولة، داخلي وخارجي.', 'An order per table, dine-in or takeaway.'], ['الوصفات', 'Recipes', 'كل وجبة تنقص موادها الخام وحدها.', 'Every dish takes its ingredients out of stock.'], ['التوصيل', 'Delivery', 'اسم الموصّل والعنوان وحالة الطلب.', 'Driver, address and order status.']]],
  ['عدد وورش', 'Tools & hardware', [['المقاسات', 'Sizes', 'نفس القطعة بمقاساتها، بلا ما تكرر الصنف.', 'The same part in every size, without duplicate items.'], ['المستعمل', 'Used returns', 'ترجيع قطعة مستعملة بالقيمة اللي تتفقوا عليها.', 'Take back a used part at the value you agree on.'], ['الديون', 'Debts', 'حساب مفتوح للورشة أو المقاول.', 'An open account for the workshop or contractor.']]],
]
let trade = 0
function drawTrades() { $('#signs').innerHTML = trades.map((t, i) => `<button type="button" role="tab" aria-selected="${i === trade}" data-i="${i}">${L(t[0], t[1])}</button>`).join(''); $('#trade').innerHTML = trades[trade][2].map((x) => `<div><b>${L(x[0], x[1])}</b><p>${L(x[2], x[3])}</p></div>`).join('') }
$('#signs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { trade = +b.dataset.i; drawTrades(); $$('#signs button')[trade].focus({ preventScroll: true }) } })

/* ── the assistant ── */
const talks = [
  { q: ['شن أكثر صنف ربّحني الشهر هذا؟', 'What earned me the most this month?'], a: ['زيت الزيتون، مع إنه مش الأكثر مبيعًا. وهذي الثلاثة الأولى بصافي الربح:', 'Olive oil, though it is not the best seller. Top three by net profit:'], t: [['زيت زيتون بكر 1 لتر', 'Extra virgin olive oil 1L', '642.00'], ['دقلة نور 1 كجم', 'Dates 1kg', '515.00'], ['قهوة عربية 200 جم', 'Arabic coffee 200g', '388.50']] },
  { q: ['زيد 5% على المشروبات', 'Raise drinks by 5%'], a: ['4 أصناف يتغير سعرها. راجعهم قبل ما ننفّذ:', '4 products will change price. Check them first:'], t: [['شاي أخضر 250 جم', 'Green tea 250g', '9.00 → 9.45'], ['قهوة عربية 200 جم', 'Arabic coffee 200g', '14.00 → 14.70'], ['عصير برتقال 1 لتر', 'Orange juice 1L', '4.50 → 4.75'], ['مياه 1.5 لتر', 'Water 1.5L', '1.50 → 1.60']], ok: ['تمت. الأسعار الجديدة في الكاشير توا.', 'Done. The new prices are on the till now.'] },
  { q: ['اقرا فاتورة المورد هذي (صورة)', 'Read this supplier invoice (photo)'], a: ['قريتها ولقيت 3 أصناف. صنف منهم ما عندكش، نضيفه؟', 'I read it and found 3 items. One is new to your shop. Add it?'], t: [['أرز بسمتي 5 كجم × 20', 'Basmati rice 5kg × 20', '620.00'], ['تونة بزيت الزيتون × 48', 'Tuna in olive oil × 48', '278.40'], ['كسكسي ناعم 1 كجم × 30 (جديد)', 'Fine couscous 1kg × 30 (new)', '105.00']], ok: ['تسجّلت في المشتريات، والمخزون زاد.', 'Saved to purchases, and stock went up.'] },
]
let talk = 1, agreed = null
function drawTalk() {
  const k = +en, x = talks[talk]
  $('#prompts').innerHTML = talks.map((t, i) => `<button type="button" aria-pressed="${i === talk}" data-i="${i}">${t.q[k]}</button>`).join('')
  $('#talk').innerHTML = `<p class="me">${x.q[k]}</p><div class="it"><p>${x.a[k]}</p><table>${x.t.map((r) => `<tr><td>${r[k]}</td><td><bdi>${r[2]}</bdi></td></tr>`).join('')}</table>${x.ok ? agreed === null ? `<div class="agree"><button type="button" class="btn yes" data-yes="1">${L('موافق، نفّذ', 'Yes, do it')}</button><button type="button" class="btn no" data-yes="0">${L('لا', 'No')}</button></div>` : agreed ? `<p class="done">${x.ok[k]}</p>` : `<p>${L('تمام، ما تغيّر شي.', 'Fine. Nothing changed.')}</p>` : ''}</div>`
}
$('#prompts').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { talk = +b.dataset.i; agreed = null; drawTalk(); $$('#prompts button')[talk].focus({ preventScroll: true }) } })
$('#talk').addEventListener('click', (e) => { const b = e.target.closest('[data-yes]'); if (b) { agreed = b.dataset.yes === '1'; drawTalk() } })

/* ── the film ── */
const chapters = [[0, 'الافتتاح', 'Opening'], [4, 'البيع', 'Selling'], [13, 'انقطاع النت', 'Internet down'], [20, 'المخزون', 'Stock'], [27, 'الديون', 'Debts'], [33, 'من الهاتف', 'On your phone']]
function drawChapters() { $('#chapters').innerHTML = chapters.map(([s, a, e]) => `<button type="button" data-s="${s}"><bdi>0:${String(s).padStart(2, '0')}</bdi>${L(a, e)}</button>`).join('') }
$('#chapters').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const v = $('#film'), go = () => { v.currentTime = +b.dataset.s; v.play().catch(() => {}) }; if (v.readyState) go(); else { v.addEventListener('loadedmetadata', go, { once: true }); v.preload = 'auto'; v.load() } })

/* ── prices ── */
const plans = [
  { id: 'business', name: ['بزنس', 'Business'], text: ['برنامج الكمبيوتر لمحل واحد. يبيع بدون إنترنت.', 'The computer program for one shop. Sells without internet.'] },
  { id: 'cloud', name: ['سحابة ومتجر', 'Cloud & store'], text: ['محلك على هاتفك، ومتجر إلكتروني باسمك.', 'Your shop on your phone, and an online store in your name.'] },
  { id: 'complete', name: ['كاملة', 'Complete'], text: [`كل خدمات السحابة: حساب للمدير، ومعاه ${C.branchesIncluded === 2 ? 'فرعين' : C.branchesIncluded + ' فروع'}.`, `Every cloud service: a manager account with ${C.branchesIncluded} branches.`], pick: true },
]
const Y = 1, rows = [
  [['الكاشير والمخزون والديون والأرباح', 'Till, stock, debts and profit'], [Y, Y, Y]],
  [['البيع بدون إنترنت على الكمبيوتر', 'Offline selling on the computer'], [Y, ['برخصة بزنس لكل محل', 'With a Business licence per shop'], ['برخصة بزنس لكل محل', 'With a Business licence per shop']]],
  [['تقارير تيليجرام', 'Telegram reports'], [Y, Y, Y]],
  [['المتابعة من الهاتف', 'Follow it from your phone'], [0, Y, Y]],
  [['متجر إلكتروني بمخزونك الحقيقي', 'Online store with live stock'], [0, Y, Y]],
  [['المساعد الذكي', 'Smart assistant'], [0, 0, Y]],
  [['الفروع والمخازن', 'Branches and warehouses'], [0, 0, [`${C.branchesIncluded === 2 ? 'فرعين' : C.branchesIncluded + ' فروع'} ضمن السعر`, `${C.branchesIncluded} included`]]],
]
const offerOn = () => C.offer.percent > 0 && C.offer.percent < 100 && (!C.offer.until || Date.now() < Date.parse(C.offer.until + 'T23:59:59+02:00'))
const wa = (text) => `https://wa.me/${C.contact.whatsapp}?text=${encodeURIComponent(text)}`
function drawPrices() {
  const k = +en, on = offerOn(), cut = (n) => Math.round(n * (100 - C.offer.percent)) / 100
  $('#offer').hidden = !on; if (on) $('#offer').textContent = `${L(C.offer.ar, C.offer.en) || L('عرض', 'Offer')}: ${L('خصم', 'save')} ${C.offer.percent}%${C.offer.until ? L(` حتى ${C.offer.until}`, ` until ${C.offer.until}`) : ''}`
  let html = '<div class="ph lab"></div>'
  plans.forEach((p, i) => { const { usd, per } = C.prices[p.id], now = on ? cut(usd) : usd
    html += `<div class="ph${p.pick ? ' pick' : ''}" style="--o:${i * 100}"><h3>${p.name[k]}</h3><p>${p.text[k]}</p><span class="price">${on ? `<s><bdi>$${short(usd)}</bdi></s>` : ''}<bdi>$${short(now)}</bdi></span><span class="per">${per === 'once' ? L('مرة واحدة للجهاز', 'once per computer') : L('في السنة', 'per year')}</span>${C.lydPerDollar ? `<span class="eq"><bdi>${short(Math.round(now * C.lydPerDollar))}</bdi> ${L('د.ل', 'LYD')}</span>` : ''}<a class="btn" target="_blank" rel="noopener" href="${wa(L(`مرحبا، نبي باقة «${p.name[0]}» من نواة`, `Hello, I would like the Nawat ${p.name[1]} plan`))}">${L('اطلبها', 'Order')}</a></div>` })
  rows.forEach(([label, has], r) => { html += `<div class="cell lab">${label[k]}</div>`; has.forEach((v, i) => { const c = `cell${plans[i].pick ? ' pick' : ''}${v ? '' : ' none'}${r === rows.map((x) => !!x[1][i]).lastIndexOf(true) ? ' last' : ''}`; html += `<div class="${c}" style="--o:${i * 100 + r + 1}">${v ? icon.check : `<span>${L('لا', 'No')}</span>`}<span class="mini">${label[k]}</span>${Array.isArray(v) ? `<small>${v[k]}</small>` : ''}</div>` }) })
  $('#board').innerHTML = html
  const x = C.extras, usd = (n) => '<bdi>$' + short(n) + '</bdi>'
  const cards = [
    [x.secondComputer, L('كمبيوتر ثاني في نفس المحل', 'A second computer in the same shop'), L('مربوط بالرئيسي على شبكة المحل، بلا إنترنت.', 'Linked to the main one on the shop network, no internet.')],
    [x.nextComputer, L('كل كمبيوتر بعده', 'Each computer after that'), L('بنفس الربط ونفس البيانات.', 'The same link, the same data.')],
    [x.extraBranch, L('فرع زيادة', 'An extra branch'), L('فوق الفروع اللي في الباقة الكاملة.', 'On top of the ones in the Complete plan.')],
  ]
  $('#extras').innerHTML = cards.map(([p, name, text]) => '<div><strong>' + usd(p.usd) + ' <small>' + (p.per === 'once' ? L('مرة واحدة', 'once') : L('في السنة', 'per year')) + '</small></strong><b>' + name + '</b><p>' + text + '</p></div>').join('')
  $('#pairCost').innerHTML = L('الكمبيوتر الثاني ', 'The second computer is ') + usd(x.secondComputer.usd) + L('، وكل واحد بعده ', ', each one after it ') + usd(x.nextComputer.usd) + L('. مرة واحدة، مش كل سنة.', '. Once, not every year.')
  $('#lyd').innerHTML = C.lydPerDollar ? L('الدفع بالدينار أو بالدولار.', 'Pay in dinars or dollars.') : `${L('الدفع بالدينار الليبي حسب سعر يومه.', 'Pay in Libyan dinars at the rate of the day.')} <a target="_blank" rel="noopener" href="${wa(L('مرحبا، قداش سعر نواة بالدينار اليوم؟', 'Hello, what is the Nawat price in dinars today?'))}">${L('اسألنا عن السعر اليوم', 'Ask for today’s price')}</a>`
}

/* ── questions ── */
const qa = [
  ['تخدم بدون إنترنت؟', 'Does it work without internet?', 'نعم. نسخة ويندوز تبيع وتحفظ كل شي على كمبيوتر المحل. ولو عندك النسخة السحابية، تتزامن وحدها لما يرجع النت.', 'Yes. The Windows version sells and saves everything on the shop computer. With the cloud version, it syncs by itself when the internet returns.'],
  ['التحديث يوقف شغلي أو يمسح بياناتي؟', 'Will an update stop my work or erase my data?', 'التحديث ينزل من داخل البرنامج وتركّبه في الوقت اللي يناسبك، وبياناتك تبقى على جهازك. ولو ما عجبكش، ترجع للنسخة اللي قبله. خوذ نسخة احتياطية قبل أي تركيب.', 'Updates arrive inside the program and you install them when it suits you; your data stays on your computer. If you prefer the old version you can go back to it. Take a backup before installing anything.'],
  ['شن يصير بعد 30 يومًا؟', 'What happens after 30 days?', 'تراسلنا على واتساب ونفعّلوا الرخصة على جهازك، وتكمل بنفس بياناتك.', 'Message us on WhatsApp, we activate the licence on your computer, and you carry on with the same data.'],
  ['كيف ناخذ حساب للنسخة السحابية؟', 'How do I get a cloud account?', 'اضغط «اطلبها» في الأسعار وابعتلنا على واتساب اسم المحل ونشاطه وإيميلك. نفتحولك حساب، وتخش من <a href="https://app.nawat.net.ly">app.nawat.net.ly</a> من الهاتف أو أي كمبيوتر. ولو عندك برنامج الكمبيوتر، نربطوهم ببعض.', 'Press “Order” in the prices and send us your shop name, trade and email on WhatsApp. We open the account and you sign in at <a href="https://app.nawat.net.ly">app.nawat.net.ly</a> from your phone or any computer. If you have the computer program, we link the two.'],
  ['نقدر نستعملها برا ليبيا؟', 'Can I use it outside Libya?', 'نعم. تختار عملتك من الإعدادات، ومفتاح الهاتف وبداية اليوم يتبدلوا معاها: مصر وتونس والجزائر والمغرب والسعودية والخليج والعراق والأردن وغيرها. التجربة نفسها 30 يوم، وللاشتراك راسلنا على واتساب ونتفقوا على طريقة الدفع اللي تناسبك.', 'Yes. Pick your currency in Settings and the phone code and start of day follow: Egypt, Tunisia, Algeria, Morocco, Saudi Arabia, the Gulf, Iraq, Jordan and more. The same 30-day trial applies; to subscribe, message us on WhatsApp and we agree on a way to pay that suits you.'],
  ['قارئ الباركود والطابعة اللي عندي يخدموا؟', 'Will my barcode reader and printer work?', 'نواة تخدم مع قارئات الباركود والطابعات الحرارية وA4، وتطبع ملصقات الباركود. ولو شاك في جهازك، ابعتلنا اسمه.', 'Nawat works with barcode readers, thermal and A4 printers, and prints barcode labels. If you are not sure about yours, send us its name.'],
  ['منو يقدر يشوف أرقامي؟', 'Who can see my figures?', 'أنت، والموظفين اللي تعطيهم الصلاحية. وكل موظف يشوف اللي تسمحله بيه بس.', 'You, and the staff you allow. Each one sees only what you permit.'],
]
function drawQa() { $('#qa').innerHTML = qa.map((q) => `<details><summary>${L(q[0], q[1])}${icon.plus}</summary><p>${L(q[2], q[3])}</p></details>`).join('') }

/* ── language, theme, contact ── */
const nodes = $$('[data-en]').map((n) => [n, n.innerHTML, n.dataset.en]), labels = $$('[data-en-label]').map((n) => [n, n.getAttribute('aria-label'), n.dataset.enLabel])
const site = 'https://nawat.net.ly/'
function links() {
  $$('[data-wa]').forEach((a) => { a.href = wa(L('مرحبا، أبي أعرف أكثر عن منظومة نواة', 'Hello, I would like to know more about Nawat')); a.target = '_blank'; a.rel = 'noopener' })
  $$('[data-phone]').forEach((b) => { b.textContent = C.contact.phoneIntl })
  const m = $('#mail'); m.href = 'mailto:' + C.contact.email; m.firstElementChild.textContent = C.contact.email
  $('#get').href = C.download(C.version); $('#ver').textContent = C.version; $('#prev').href = C.download(C.previous); $('#prev').textContent = L('نزّل ', 'download ') + C.previous
  $('#getLinux').hidden = !C.linuxVersion; if (C.linuxVersion) $('#getLinux').href = C.downloadLinux(C.linuxVersion)
  $('#send').textContent = L('ابعته على واتساب', 'Send it on WhatsApp'); $('#send').href = $('#share').href = 'https://wa.me/?text=' + encodeURIComponent(L('منظومة نواة للمحلات، حمّلها من الكمبيوتر: ', 'Nawat for shops, download it on a computer: ') + site + '#start'); $('#send').target = $('#share').target = '_blank'
}
function draw() {
  document.documentElement.lang = en ? 'en' : 'ar'; document.documentElement.dir = en ? 'ltr' : 'rtl'
  document.title = L('نواة | منظومة مبيعات تبيع حتى بدون إنترنت', 'Nawat | The till that sells without internet')
  for (const [n, a, e] of nodes) n.innerHTML = en ? e : a
  for (const [n, a, e] of labels) n.setAttribute('aria-label', en ? e : a)
  $('#lang').textContent = en ? 'العربية' : 'English'; $('#lang').lang = en ? 'ar' : 'en'; $('#lang').setAttribute('aria-label', en ? 'العربية' : 'English')
  drawGoods(); drawCart(); drawState(); drawTrades(); drawTalk(); drawChapters(); drawPrices(); drawQa(); links()
  for (const i of $$('[data-en-alt]')) { i.dataset.arAlt ||= i.alt; i.alt = en ? i.dataset.enAlt : i.dataset.arAlt }
  setSale(); counter3d?.show(lastSale); counter3d?.phone(phoneNow())
}
$('#lang').addEventListener('click', () => { en = !en; store.set('nawat_lang', en ? 'en' : 'ar'); draw() })
$('#theme').addEventListener('click', () => { const h = document.documentElement, dark = (h.dataset.theme || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light')) === 'dark'; h.dataset.theme = dark ? 'light' : 'dark'; store.set('nawat_theme', h.dataset.theme) })
draw(); if (document.readyState === 'complete') startCounter(); else addEventListener('load', () => setTimeout(startCounter, 200), { once: true }); hour($('#hours [aria-selected=true]'))
if ('IntersectionObserver' in window) new IntersectionObserver(([x]) => $('.float').classList.toggle('away', x.isIntersecting)).observe($('#contact'))
// The printed QR opens this page with ?src=qr on a phone; the program itself installs on Windows.
if (new URLSearchParams(location.search).get('src') === 'qr' && matchMedia('(max-width:800px)').matches) setTimeout(() => { const t = $('#toast'); t.innerHTML = `${L('أهلًا! نواة تتركّب على الكمبيوتر.', 'Welcome! Nawat installs on a computer.')} <a href="#start">${L('ابعت الرابط لنفسك', 'Send yourself the link')}</a>`; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 9000) }, 900)
})()
