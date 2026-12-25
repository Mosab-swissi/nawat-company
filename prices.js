/* ─────────────────────────────────────────────────────────────
   كل ما يتغير في الموقع موجود هنا فقط: الأسعار والعروض والأرقام والإصدار.
   عدّل القيمة واحفظ، والصفحة تتغير وحدها بالعربي والإنجليزي.
   ───────────────────────────────────────────────────────────── */
window.NAWAT = {
  // السعر بالدولار. per: 'once' مرة واحدة، أو 'year' كل سنة.
  prices: {
    business: { usd: 100, per: 'once' },
    cloud:    { usd: 200, per: 'year' },
    complete: { usd: 300, per: 'year' },
  },

  // الباقة الكاملة: حساب المدير، ومعه هذا العدد من الفروع ضمن السعر.
  branchesIncluded: 2,
  // ما يُضاف فوق الباقات، بالدولار. الجهاز الثاني يرتبط بالجهاز الرئيسي على شبكة المحل بلا إنترنت.
  extras: {
    secondComputer: { usd: 50, per: 'once' },
    nextComputer:   { usd: 40, per: 'once' },
    extraBranch:    { usd: 75, per: 'year' },
  },

  // تخفيض عام. percent: 0 يعني لا يوجد عرض. until: آخر يوم للعرض، وبعده يختفي وحده.
  // مثال: { percent: 20, until: '2027-01-31', ar: 'عرض السنة الجديدة', en: 'New year offer' }
  offer: { percent: 0, until: '', ar: '', en: '' },

  // سعر الدولار بالدينار الليبي. null يعني: نكتب «بالدينار حسب سعر اليوم» ولا نعرض رقمًا.
  lydPerDollar: null,

  contact: {
    whatsapp: '218923497337',
    phoneIntl: '+218 92 349 7337',
    email: 'mzmssf@gmail.com',
  },

  version: '3.8.6',
  previous: '3.8.5',
  download: (v) => `https://github.com/Mosab-swissi/nawat-company/releases/download/v${v}/Nawat-POS-Setup-${v}.exe`,

  // نسخة لينكس. اكتب رقم الإصدار بعد رفع ملفها على GitHub، وعندها فقط يظهر زرها. فارغ = الزر مخفي.
  linuxVersion: '',
  downloadLinux: (v) => `https://github.com/Mosab-swissi/nawat-company/releases/download/v${v}/Nawat-POS-${v}-x86_64.AppImage`,
}
