import { useMemo, useState } from "react";
import { ArrowLeft, Check, Clipboard, Clock3, ImagePlus, LockKeyhole, Mail, Pencil, Plus, ShieldCheck, ShoppingBag, Ticket, Trash2, Upload, X } from "lucide-react";

type Product = { id: number; name: string; tag: string; description: string; price: number; image: string; accent: string };

const seed: Product[] = [
  { id: 1, name: "بوست شهر", tag: "الأكثر طلبًا", description: "خيار رقمي سريع للأعضاء الذين يريدون تفعيلًا مباشرًا ومتابعة واضحة.", price: 6, image: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=900&q=80", accent: "#ff3b30" },
  { id: 2, name: "باقة 14 يوم", tag: "قيمة أعلى", description: "باقة مرتبة للاستخدام اليومي مع تعليمات وصول مختصرة ودعم تذكرة.", price: 14.6, image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=900&q=80", accent: "#f5f5f2" },
  { id: 3, name: "VIP Drop", tag: "جديد", description: "إصدار محدود لمحبي العروض الخاصة والطلبات ذات الأولوية.", price: 22, image: "https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?auto=format&fit=crop&w=900&q=80", accent: "#ff3b30" },
];

const ADMIN_PASSWORD = "yaf3.store.password510";
const rate = 0.205;

export default function Home() {
  const [products, setProducts] = useState<Product[]>(seed);
  const [loaded, setLoaded] = useState(false);

  // Load shared products from server
  if (typeof window !== "undefined" && !(window as any).__yaf3_products_loading) {
    (window as any).__yaf3_products_loading = true;
    fetch("/api/products")
      .then(r => r.json())
      .then((data) => {
        if (Array.isArray(data) && data.length) setProducts(data);
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }
  const [selected, setSelected] = useState<Product | null>(null);
  const [checkout, setCheckout] = useState<Product | null>(null);
  const [admin, setAdmin] = useState(false);
  const [adminAuthed, setAdminAuthed] = useState(false);
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [step, setStep] = useState<"email" | "payment" | "ticket">("email");
  const [seconds, setSeconds] = useState(10);
  const [copied, setCopied] = useState(false);
  const [ticket, setTicket] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [invoiceNo, setInvoiceNo] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [emailCopied, setEmailCopied] = useState(false);

  const persist = (items: Product[]) => {
    setProducts(items);
    fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(items),
    }).catch(() => {});
  };
  const nextInvoiceNumber = () => {
    const key = "yaf3-invoice-counter";
    const current = Number(localStorage.getItem(key) || "0") + 1;
    localStorage.setItem(key, String(current));
    return `YAF3-${current}`;
  };
  const buildEmailBody = (inv: string, customerEmail: string, product: Product) => {
    const customerName = customerEmail.split("@")[0] || customerEmail;
    return `السلام عليكم ورحمة الله وبركاته،

عميلنا العزيز،

شكراً لثقتك واختيارك يافع ستور ❤️

تم استلام طلبك بنجاح، ونرفق لك تفاصيل الفاتورة الخاصة بطلبك:

━━━━━━━━━━━━━━━━━━
تفاصيل الفاتورة

رقم الفاتورة: #${inv}

اسم العميل: ${customerName}

المنتج: ${product.name}

الكمية: 1

المبلغ الإجمالي: ${product.price.toFixed(2)} ر.س

طريقة الدفع: تحويل يدوي (Revolut)

━━━━━━━━━━━━━━━━━━

نشكرك على ثقتك بنا، ونسعد دائماً بخدمتك.

YAFEH STORE
جـودتـنـا ثـقـتـك، وخـدمـتـنـا تـمـيـزك.

للاستفسارات أو الدعم الفني، يرجى التواصل معنا عبر سيرفر الديسكورد.

مع تحيات فريق يافع ستور.`;
  };
  const openCheckout = (p: Product) => { setCheckout(p); setStep("email"); setSeconds(10); setEmail(""); setTicket(false); setInvoiceNo(""); setEmailBody(""); setEmailCopied(false); };
  const startPayment = () => { if (!email.includes("@")) return; setStep("payment"); setSeconds(10); const timer = window.setInterval(() => setSeconds(s => { if (s <= 1) { window.clearInterval(timer); return 0; } return s - 1; }), 1000); };
  const copyAmount = async () => { if (!checkout) return; await navigator.clipboard?.writeText(checkout.price.toFixed(2)); setCopied(true); window.setTimeout(() => setCopied(false), 1600); };
  const saveProduct = (event: React.FormEvent<HTMLFormElement>) => { event.preventDefault(); const data = new FormData(event.currentTarget); const item: Product = { id: editing?.id || Date.now(), name: String(data.get("name")), tag: String(data.get("tag") || "عرض جديد"), description: String(data.get("description")), price: Number(data.get("price")), image: String(data.get("image") || seed[0].image), accent: "#ff3b30" }; persist(editing?.id ? products.map(p => p.id === editing.id ? item : p) : [item, ...products]); setEditing(null); };

  return <div className="site-shell" dir="rtl">
    <header className="topbar"><a className="brand" href="#top"><span className="brand-mark">Y3</span><span><b>YAF3</b> STORE</span></a><nav><a href="#products">المنتجات</a><a href="#how">كيف نشتري؟</a><a className="contact-admin" href="https://discord.gg/uhe8XVRHMp" target="_blank" rel="noreferrer">تواصل مع الإدارة</a><button className="ghost-btn" onClick={() => setAdmin(true)}><LockKeyhole size={15}/> الأدمن</button></nav><div className="status-pill"><span/> متصل الآن</div></header>

    <main id="top">
      <section className="hero container"><div className="hero-copy"><div className="eyebrow">DIGITAL GOODS / 2026</div><h1>كل ما تحتاجه،<br/><em>في مكان واحد.</em></h1><p>منتجات رقمية مختارة بعناية، بأسعار واضحة وخطوات شراء بسيطة. ادخل، اختر، وارفع إثباتك للتفعيل.</p><div className="hero-actions"><a className="primary-btn" href="#products" onClick={(e) => { e.preventDefault(); document.getElementById("products")?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>تصفح المتجر <ArrowLeft size={18}/></a><span className="mini-note"><ShieldCheck size={16}/> مراجعة يدوية للطلبات</span></div></div><div className="hero-visual"><div className="hero-card"><div className="server-art"/><div className="hero-card-content"><span className="card-kicker">YAF3 / SERVER 01</span><div className="card-number">14.6</div><span className="card-caption">SAR / DIGITAL ACCESS</span></div><div className="card-seal">Y3</div></div><div className="signal-dock"><a href="#products" onClick={(e) => { e.preventDefault(); document.getElementById("products")?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>AX3</a><a href="#how" onClick={(e) => { e.preventDefault(); document.getElementById("how")?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>ابتكار</a><button onClick={() => setAdmin(true)}>كفاءة</button></div></div></section>

      <section id="products" className="products-section container"><div className="section-head"><div><div className="eyebrow">01 / STORE</div><h2>المنتجات المتاحة</h2></div><span className="count">{products.length.toString().padStart(2,"0")} منتجات</span></div><div className="product-grid">{products.map((p, i) => <article className="product-card" key={p.id}><div className="product-image"><img src={p.image} alt={p.name}/><span className="tag">{p.tag}</span><span className="index">0{i+1}</span></div><div className="product-body"><h3>{p.name}</h3><p>{p.description}</p><div className="product-foot"><div><small>السعر</small><strong>{p.price.toFixed(2)} <small>ر.س</small></strong></div><button className="buy-btn" onClick={() => { setSelected(p); }}>اشتر الآن <ArrowLeft size={16}/></button></div></div></article>)}</div></section>

      <section id="how" className="steps container"><div className="steps-intro"><div className="eyebrow">02 / PROCESS</div><h2>بسيطة من<br/><em>البداية للنهاية.</em></h2><p>بعد اختيار المنتج، نحتاج بريدك الإلكتروني لإرسال رقم التذكرة ومتابعة الطلب.</p></div><div className="step-list"><div><span>01</span><div><h3>اختر منتجك</h3><p>اضغط على «اشتر الآن» وحدد المنتج المناسب لك.</p></div></div><div><span>02</span><div><h3>أكمل تعليمات الدفع</h3><p>سيظهر المبلغ بالريال مع قيمة تقريبية بالجنيه الإسترليني.</p></div></div><div><span>03</span><div><h3>ارفع الإثبات وافتح تذكرة</h3><p>يراجع فريق YAF3 الطلب يدويًا قبل التفعيل.</p></div></div></div></section>
    </main>
    <footer><div className="brand"><span className="brand-mark">Y3</span><span><b>YAF3</b> STORE</span></div><span>الدفع اليدوي يحتاج مراجعة قبل التفعيل</span></footer>

    {selected && <div className="overlay"><div className="modal product-modal"><button className="close" onClick={() => setSelected(null)}><X/></button><img src={selected.image} alt=""/><div><div className="eyebrow">PRODUCT / 0{selected.id}</div><h2>{selected.name}</h2><p>{selected.description}</p><div className="modal-price">{selected.price.toFixed(2)} <small>ر.س</small></div><button className="primary-btn wide" onClick={() => { setSelected(null); openCheckout(selected); }}>ابدأ الشراء <ArrowLeft size={18}/></button></div></div></div>}

    {checkout && <div className="overlay"><div className="modal checkout-modal"><button className="close" onClick={() => setCheckout(null)}><X/></button><div className="checkout-top"><span className="eyebrow">CHECKOUT / {step === "ticket" ? "DONE" : "SECURE FLOW"}</span><span className="checkout-product">{checkout.name}</span></div>{step === "email" && <><h2>أين نرسل تفاصيل طلبك؟</h2><p>أدخل بريدًا صحيحًا لاستلام رقم التذكرة ومتابعة المراجعة.</p><label>البريد الإلكتروني<div className="input-wrap"><Mail size={17}/><input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com"/></div></label><button className="primary-btn wide" onClick={startPayment}>متابعة للدفع <ArrowLeft size={18}/></button></>}{step === "payment" && <>{seconds === 0 ? <div className="payment-amount converted-payment"><small>انسخ المبلغ المطلوب</small><strong>£{(checkout.price * rate).toFixed(2)} <span>GBP</span></strong><button onClick={async () => { await navigator.clipboard?.writeText((checkout.price * rate).toFixed(2)); setCopied(true); window.setTimeout(() => setCopied(false), 1600); }}>{copied ? <Check size={16}/> : <Clipboard size={16}/>} {copied ? "تم النسخ" : "نسخ المبلغ"}</button>{copied && <a className="claim-posts-link" href="https://discord.gg/ZpBPRSgmPE" target="_blank" rel="noreferrer">بعد التحويل، صوّر العملية واضغط على استلام البوستات <ArrowLeft size={15}/></a>}</div> : <div className="payment-amount waiting-payment"><small>سيظهر المبلغ المحول بعد انتهاء العدّاد</small><strong>•••</strong></div>}<div className="timer"><Clock3 size={17}/> {seconds > 0 ? `سيظهر المبلغ المطلوب بعد ${seconds} ثوانٍ` : "المبلغ جاهز للنسخ"}</div>{seconds === 0 && <div className="payment-instructions"><b>عزيزي العميل، نرجو اتباع الخطوات التالية</b><p>انسخ المبلغ المحول أعلاه، افتح رابط Revolut، ثم أرسل صورة الإثبات لفتح التذكرة.</p><div className="payment-warning" style={{background:"#3d0710",border:"1px solid #ff3b30",color:"#fff",padding:"12px 14px",margin:"12px 0",borderRadius:8,fontSize:13,lineHeight:1.8,textAlign:"right"}}><b>⚠️ تنبيه مهم:</b><br/>بعد التحويل يجب عليك تصوير صورة إثبات التحويل، ثم الذهاب إلى السيرفر وفتح تذكرة وإرسال الصورة.</div><a className="payment-link" href="https://revolut.me/yaf3_510?currency=GBP&amount=143&note=%D9%A1%D9%A4%20%D8%A8%D9%88%D8%B3%D8%AA%20%D8%B4%D9%87%D8%B1" target="_blank" rel="noreferrer">فتح رابط الدفع في Revolut <ArrowLeft size={16}/></a><div className="payment-proof-grid"><a href="https://cdn.imagetourls.com/uploads/tyImg/ZiztRDH9.jpg" target="_blank" rel="noreferrer"><img src="https://cdn.imagetourls.com/uploads/tyImg/ZiztRDH9.jpg" alt="خطوات إدخال العنوان"/></a><a href="https://cdn.imagetourls.com/uploads/tyImg/PbgSyDlK.jpg" target="_blank" rel="noreferrer"><img src="https://cdn.imagetourls.com/uploads/tyImg/PbgSyDlK.jpg" alt="صفحة الدفع بالجنيه الإسترليني"/></a></div><label className="upload-box"><Upload size={18}/> ارفع صورة إثبات الدفع<input type="file" accept="image/*" onChange={() => setTicket(true)}/></label><button className="primary-btn wide" disabled={!ticket} onClick={() => { const inv = nextInvoiceNumber(); setInvoiceNo(inv); if (checkout) setEmailBody(buildEmailBody(inv, email, checkout)); setStep("ticket"); }}>{ticket ? "فتح تذكرة المراجعة" : "اختر صورة أولًا"} <Ticket size={17}/></button></div>}</>}{step === "ticket" && <div className="success-state"><div className="success-icon"><Check/></div><h2>تم استلام طلبك</h2><p>تم إنشاء الفاتورة وإعداد رسالة البريد للعميل <b>{email}</b>.</p><div className="notice">رقم الفاتورة: <strong>{invoiceNo || "—"}</strong> · حالة الطلب: <strong>بانتظار المراجعة اليدوية</strong></div><div className="invoice-preview" style={{textAlign:"right",background:"#1a0a0e",border:"1px solid rgba(255,59,48,.45)",padding:"14px 16px",marginTop:14,marginBottom:12,whiteSpace:"pre-wrap",fontSize:12,lineHeight:1.75,color:"#f3e8ea",maxHeight:260,overflow:"auto"}}>{emailBody}</div><div style={{display:"flex",gap:10,flexWrap:"wrap",justifyContent:"center"}}><button className="primary-btn" onClick={async () => { await navigator.clipboard?.writeText(emailBody); setEmailCopied(true); window.setTimeout(() => setEmailCopied(false), 1800); }}>{emailCopied ? "تم نسخ الرسالة" : "نسخ محتوى الرسالة"}</button><a className="ghost-btn" href={`mailto:${email}?subject=${encodeURIComponent("فاتورة طلبك من YAF3 STORE — " + invoiceNo)}&body=${encodeURIComponent(emailBody)}`} style={{display:"inline-flex",alignItems:"center",justifyContent:"center",padding:"10px 16px"}}>فتح البريد وإرسال</a><button className="ghost-btn" onClick={() => setCheckout(null)}>إغلاق</button></div><p style={{fontSize:11,opacity:.75,marginTop:10}}>ملاحظة: الإرسال التلقائي الحقيقي يحتاج ربط خدمة بريد (Resend / SMTP). حالياً يمكنك نسخ الرسالة أو فتح تطبيق البريد.</p></div>}</div></div>}

    {admin && <div className="overlay"><div className="modal admin-modal"><button className="close" onClick={() => setAdmin(false)}><X/></button>{!adminAuthed ? <div className="admin-login"><div className="admin-icon"><LockKeyhole/></div><div className="eyebrow">YAF3 / ADMIN</div><h2>لوحة التحكم</h2><p>أدخل كلمة المرور للوصول إلى إدارة المنتجات.</p><input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="كلمة المرور" autoFocus/><button className="primary-btn wide" onClick={() => password === ADMIN_PASSWORD && setAdminAuthed(true)}>دخول آمن <ArrowLeft size={17}/></button></div> : <><div className="admin-head"><div><div className="eyebrow">CONTROL ROOM</div><h2>إدارة المنتجات</h2></div><button className="primary-btn" onClick={() => setEditing({id:0,name:"",tag:"عرض جديد",description:"",price:0,image:seed[0].image,accent:"#ff3b30"})}><Plus size={17}/> إضافة منتج</button></div><div className="admin-list">{products.map(p => <div className="admin-row" key={p.id}><img src={p.image} alt=""/><div><b>{p.name}</b><span>{p.description}</span></div><strong>{p.price.toFixed(2)} ر.س</strong><button onClick={() => setEditing(p)}><Pencil size={16}/></button><button className="danger" onClick={() => persist(products.filter(x => x.id !== p.id))}><Trash2 size={16}/></button></div>)}</div></>}</div></div>}
    {editing && <div className="overlay nested"><form className="modal edit-modal" onSubmit={saveProduct}><button type="button" className="close" onClick={() => setEditing(null)}><X/></button><div className="eyebrow">PRODUCT EDITOR</div><h2>{editing.id ? "تعديل المنتج" : "إضافة منتج"}</h2><label>اسم المنتج<input name="name" defaultValue={editing.name} required/></label><label>الشارة<input name="tag" defaultValue={editing.tag}/></label><label>الوصف<textarea name="description" defaultValue={editing.description} required/></label><div className="two-cols"><label>السعر<input name="price" type="number" step="0.01" defaultValue={editing.price} required/></label><label>رابط الصورة<input name="image" defaultValue={editing.image}/></label></div><button className="primary-btn wide" type="submit"><Check size={17}/> حفظ المنتج</button></form></div>}
  </div>;
}
