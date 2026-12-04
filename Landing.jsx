import { useEffect, useState } from "react";
import { motion, MotionConfig } from "framer-motion";
import { toast } from "sonner";
import { Phone, MessageCircle, CheckCircle2, Star, CalendarClock, ShieldCheck, Zap, BadgeCheck, ReceiptText, ArrowUpRight, Plus, MapPin } from "lucide-react";
import { api, formatApiErrorDetail } from "../lib/api";

const PHONE = process.env.REACT_APP_PHONE || "";
const WHATSAPP = process.env.REACT_APP_WHATSAPP || "";
const TEL = `tel:+${PHONE.replace(/\D/g, "")}`;
const waLink = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent("Hi KeedaKleen, I would like to book a pest control visit in Chandigarh.")}`;
const U = (id, w = 900) => `https://images.unsplash.com/${id}?crop=entropy&cs=srgb&fm=jpg&q=80&w=${w}`;

const IMG = {
  hero: U("photo-1581578017093-cd30fce4eeb7", 1200),
  s1: U("photo-1757387240036-d7eb9b096c40"),
  s2: U("photo-1609561515089-91b7fa540820"),
  s3: U("photo-1771360963016-1408c2de12c4"),
  g1: U("photo-1600565193348-f74bd3c7ccdf"),
  g2: U("photo-1577219491135-ce391730fb2c"),
};

const SERVICES = [
  { img: IMG.s1, n: "01", title: "Residential Roach Defense", desc: "Odorless gel placed directly into nesting crevices — no need to vacate your home.", rule: "2-Hour Visit", price: "Custom Quote" },
  { img: IMG.s2, n: "02", title: "Termite Barrier Seal", desc: "Sub-surface treatment forming a protective perimeter under woodwork and frames.", rule: "3-Year Written Seal", price: "Custom Quote" },
  { img: IMG.s3, n: "03", title: "Commercial Kitchen Protocol", desc: "Discreet night-time service tailored for Chandigarh restaurants and food businesses.", rule: "Night Operational", price: "Custom Contract" },
];
const STANDARDS = [
  { icon: ShieldCheck, title: "Kid & Pet Sanctuary", desc: "No harmful airborne sprays. Targeted baits placed where children and pets can't reach." },
  { icon: Zap, title: "Same-Day Crew", desc: "Fast response across every sector of Chandigarh." },
  { icon: BadgeCheck, title: "Assured Re-Visit", desc: "Every residential and commercial job is backed by a re-visit promise." },
  { icon: ReceiptText, title: "Transparent Invoicing", desc: "Fixed rates and a clear scope agreed before the technician starts." },
];
const STEPS = [
  ["Book", "Share your address, pest problem and preferred slot."],
  ["Confirm", "Our dispatch desk calls you to confirm time and quote."],
  ["Treat", "A technician completes the treatment, explaining each step."],
  ["Assure", "Pests return? We re-visit under our service promise."],
];
const GALLERY = [
  { img: IMG.g1, alt: "Pest treatment around restaurant cooking lines", caption: "Restaurant Kitchen Lines", tag: "After-Hours Treatment" },
  { img: IMG.g2, alt: "Hotel kitchen station kept hygienic", caption: "Hotel Kitchen Stations", tag: "Food-Safe Procedures" },
  { img: IMG.hero, alt: "Technician in mask, goggles and gloves applying targeted treatment", caption: "Targeted Application", tag: "Trained Technician" },
];
const SUPPLIED_FEEDBACK = [
  { id: "supplied-1", text: "The person did a good job. He was very nice & courteous and went about his job well. Overall, good work." },
  { id: "supplied-2", text: "Thank you for the excellent pest control service. You were punctual, knowledgeable, and very thorough in your work. I appreciate how clearly you explained the process and made sure every area was treated properly." },
  { id: "supplied-3", text: "Very polite and nice Mr Arjun Singh. Completely focused on the job in hand and did extra check to ensure no point is left." },
];
const FAQ = [
  ["Is the treatment safe for kids and pets?", "Safety for children and pets is our core promise. We use targeted placements rather than airborne sprays, and your technician will explain what is applied and where."],
  ["Do I need to vacate my home?", "For residential gel treatments, no — the product is placed in crevices and you can stay at home."],
  ["How much does it cost?", "Rates depend on property area and treatment type. Your exact quote is confirmed on a call before any visit."],
  ["Which areas do you cover?", "All sectors of Chandigarh — homes, flats, cafes, restaurants and commercial kitchens."],
  ["Can I reschedule or cancel?", "Yes. After booking, use the Request Date Change or Cancel Visit buttons on the confirmation screen, or call us."],
];
const TREATMENTS = ["Cockroach Gel Treatment", "Sub-Terranean Termite Defense", "Commercial Kitchen Protocol", "Rodent Barrier Extermination"];
const SLOTS = ["Morning (9 AM – 12 PM)", "Afternoon (12 – 4 PM)", "Evening (4 – 7 PM)"];

// Local date (not UTC) so Indian users never see "yesterday" as the minimum date.
function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
const blank = () => ({ name: "", phone: "", address: "", treatment_type: TREATMENTS[0], preferred_date: "", preferred_slot: SLOTS[0] });

const lbl = "block text-[11px] uppercase tracking-[0.16em] text-[#615243] mb-2 font-semibold";
const inp = "w-full bg-white border border-[#ddd0bd] focus:border-[#b88a4a] focus:ring-4 focus:ring-[#b88a4a]/15 text-[#2b241d] text-sm px-4 py-3.5 rounded-lg outline-none transition-shadow";
const gold = "bg-gradient-to-b from-[#c9a064] to-[#a87942] hover:from-[#d3ab6f] hover:to-[#b5834a] text-white text-xs font-semibold uppercase tracking-[0.16em] rounded-full shadow-lg shadow-[#a87942]/30 transition-shadow hover:shadow-xl disabled:opacity-60";
const ghost = "border border-[#d1c2ad] hover:border-[#a87942] text-[#2b241d] text-xs font-semibold uppercase tracking-[0.14em] rounded-full transition-colors";
const eyebrow = "text-[11px] uppercase tracking-[0.22em] text-[#a87942] font-bold block mb-3";

function Reveal({ children, delay = 0, className = "" }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.7, delay, ease: [0.2, 0.7, 0, 1] }}>
      {children}
    </motion.div>
  );
}

function Logo({ light }) {
  return (
    <a href="#top" data-testid="brand-logo-link" className="flex items-center gap-3">
      <svg className="w-9 h-9" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <circle cx="16" cy="16" r="14" stroke="#c9a064" strokeWidth="1.5" />
        <path className="kk-draw" pathLength="1" d="M11 10V22M11 16L15 11M11 16L15 21M17 10V22M17 16L21 11M17 16L21 21" stroke={light ? "#fcfaf6" : "#2b241d"} strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <div className="flex flex-col">
        <span data-testid="brand-name" className={`font-serif-display text-2xl font-bold leading-none ${light ? "text-[#fcfaf6]" : "text-[#2b241d]"}`}>KeedaKleen</span>
        <span data-testid="brand-tagline" className="hidden sm:block text-[9px] tracking-[0.18em] uppercase text-[#d8b98a] font-semibold mt-1">Safe for family. Sure against pests.</span>
      </div>
    </a>
  );
}

export default function Landing() {
  const [form, setForm] = useState(blank());
  const [submitting, setSubmitting] = useState(false);
  const [booked, setBooked] = useState(null);
  const [reviews, setReviews] = useState(null);
  const [showReschedule, setShowReschedule] = useState(false);
  const [rsDate, setRsDate] = useState("");
  const [rsSlot, setRsSlot] = useState(SLOTS[0]);
  const [rsSubmitting, setRsSubmitting] = useState(false);
  const [rescheduled, setRescheduled] = useState(false);
  const [showCancel, setShowCancel] = useState(false);
  const [cancelSubmitting, setCancelSubmitting] = useState(false);
  const [cancelled, setCancelled] = useState(false);

  useEffect(() => {
    api.get("/reviews").then(({ data }) => setReviews(data)).catch(() => setReviews([]));
  }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const displayedReviews = reviews?.length ? reviews : SUPPLIED_FEEDBACK;
  const reset = () => { setBooked(null); setCancelled(false); setRescheduled(false); setShowCancel(false); setShowReschedule(false); setForm(blank()); };

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      const { data } = await api.post("/enquiries", form);
      setBooked(data);
      toast.success("Visit request received. We will call you to confirm.");
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail));
    } finally { setSubmitting(false); }
  }
  async function handleReschedule(e) {
    e.preventDefault();
    if (rsSubmitting || !booked) return;
    setRsSubmitting(true);
    try {
      const { data } = await api.post(`/enquiries/${booked.id}/reschedule`, { new_date: rsDate, new_slot: rsSlot });
      setBooked(data); setRescheduled(true); setShowReschedule(false);
      toast.success("Reschedule request sent. We will call you to confirm the new time.");
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail));
    } finally { setRsSubmitting(false); }
  }
  async function handleCancel() {
    if (cancelSubmitting || !booked) return;
    setCancelSubmitting(true);
    try {
      await api.post(`/enquiries/${booked.id}/cancel`);
      setCancelled(true); setShowCancel(false);
      toast.success("Your visit request has been cancelled.");
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail));
    } finally { setCancelSubmitting(false); }
  }

  return (
    <MotionConfig reducedMotion="user">
      <div style={{ backgroundColor: "#fcfaf6", color: "#2b241d", minHeight: "100vh" }} className="antialiased selection:bg-[#c9a064] selection:text-white pb-20 md:pb-0">
        {/* NAV */}
        <header data-testid="site-header" className="sticky top-0 z-50 bg-[#1c1712]/90 backdrop-blur-xl border-b border-white/10">
          <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
            <Logo light />
            <nav className="flex items-center gap-7">
              <a href="#services" data-testid="nav-treatments-link" className="hidden md:inline text-[11px] uppercase tracking-[0.18em] text-[#cbbca8] hover:text-white transition-colors">Treatments</a>
              <a href="#why-us" data-testid="nav-why-us-link" className="hidden md:inline text-[11px] uppercase tracking-[0.18em] text-[#cbbca8] hover:text-white transition-colors">Our Standard</a>
              <a href="#faq" className="hidden md:inline text-[11px] uppercase tracking-[0.18em] text-[#cbbca8] hover:text-white transition-colors">FAQ</a>
              <a href="#booking" data-testid="nav-request-service-btn" className={`${gold} px-6 py-3`}>Request Service</a>
            </nav>
          </div>
        </header>

        {/* HERO */}
        <section id="top" className="relative overflow-hidden bg-[#1c1712] text-[#fcfaf6] kk-grain">
          <div className="absolute -top-40 -right-40 w-[640px] h-[640px] rounded-full bg-[#a87942]/20 blur-3xl" aria-hidden="true" />
          <div className="relative max-w-6xl mx-auto px-6 py-20 md:py-28 grid grid-cols-1 lg:grid-cols-12 gap-14 items-center">
            <div className="lg:col-span-7">
              <span data-testid="hero-service-area" className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[#d8b98a] font-bold border border-[#d8b98a]/30 rounded-full px-4 py-2 mb-8">
                <MapPin className="w-3.5 h-3.5" /> All Chandigarh Sectors
              </span>
              <h1 className="font-serif-display text-5xl md:text-6xl lg:text-7xl leading-[1.02] mb-7">
                <span className="kk-ln"><span>Pure living spaces.</span></span>
                <span className="kk-ln"><span className="kk-gold-text italic">Zero pest intrusion.</span></span>
              </h1>
              <p data-testid="hero-differentiator" className="kk-fade text-lg text-[#cbbca8] leading-relaxed mb-10 max-w-xl">
                Safe for kids and pets, fast same-day service, and guaranteed results under clear service rules across Chandigarh.
              </p>
              <div className="kk-fade flex flex-wrap items-center gap-4">
                <a href="#booking" data-testid="hero-book-btn" className={`${gold} px-8 py-4 inline-flex items-center gap-2`}>Schedule An Inspection <ArrowUpRight className="w-4 h-4" /></a>
                <a href={waLink} target="_blank" rel="noopener noreferrer" data-testid="hero-whatsapp-btn" className="border border-white/25 hover:border-[#d8b98a] text-white text-xs font-semibold uppercase tracking-[0.14em] rounded-full px-7 py-4 inline-flex items-center gap-2 transition-colors">
                  <MessageCircle className="w-4 h-4" /> Direct WhatsApp
                </a>
              </div>
            </div>
            <div className="lg:col-span-5">
              <figure className="kk-wipe relative aspect-[4/5] rounded-[28px] overflow-hidden ring-1 ring-white/15 shadow-2xl shadow-black/50">
                <img src={IMG.hero} alt="Technician in mask, goggles and gloves applying a targeted pest treatment" className="absolute inset-0 w-full h-full object-cover" loading="eager" fetchpriority="high" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1c1712]/70 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <div data-testid="hero-media-caption" className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4">
                    <span className="text-[10px] uppercase tracking-[0.18em] text-[#e6c993] block font-semibold mb-1">Standard of Care</span>
                    <p className="text-sm text-white/95">Odourless gel treatments designed for homes with infants &amp; pets.</p>
                  </div>
                </div>
              </figure>
            </div>
          </div>
          {/* trust strip */}
          <div className="relative border-t border-white/10">
            <div className="max-w-6xl mx-auto px-6 py-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-[11px] uppercase tracking-[0.16em] text-[#cbbca8]">
              {["Family-Safe Chemistry", "Same-Day Dispatch", "Guaranteed Re-Visit", "Fixed, Clear Quotes"].map((t) => (
                <span key={t} className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#c9a064] shrink-0" />{t}</span>
              ))}
            </div>
          </div>
        </section>

        {/* SERVICES */}
        <section id="services" className="py-24 md:py-32 bg-[#f8f4ed]">
          <div className="max-w-6xl mx-auto px-6">
            <Reveal className="max-w-2xl mb-16">
              <span className={eyebrow}>Refined Protection</span>
              <h2 className="font-serif-display text-4xl md:text-5xl leading-tight">Signature treatment suites</h2>
            </Reveal>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {SERVICES.map((s, i) => (
                <Reveal key={s.title} delay={i * 0.1}>
                  <article data-testid={`service-card-${i + 1}`} className="group h-full bg-white border border-[#e9e1d3] rounded-3xl overflow-hidden flex flex-col hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-[#a87942]/15 transition-transform duration-500">
                    <div className="relative aspect-[16/11] overflow-hidden bg-[#ebdcc8]">
                      <img src={s.img} alt={s.title} loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                      <span className="absolute top-4 left-4 font-serif-display text-sm text-white bg-[#1c1712]/70 backdrop-blur px-3 py-1 rounded-full">{s.n}</span>
                    </div>
                    <div className="p-7 flex flex-col flex-1">
                      <h3 data-testid={`service-title-${i + 1}`} className="font-serif-display text-2xl mb-3">{s.title}</h3>
                      <p className="text-sm text-[#615243] leading-relaxed mb-6 flex-1">{s.desc}</p>
                      <div className="pt-4 border-t border-[#efe7d9] flex justify-between items-center text-xs text-[#a87942]">
                        <span>{s.rule}</span><span className="font-bold">{s.price}</span>
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
            <p data-testid="services-sample-note" className="text-xs text-[#716252] mt-8 italic">Rates vary by property area and treatment type — your exact quote is confirmed on call before any visit.</p>
          </div>
        </section>

        {/* PROCESS */}
        <section className="py-24 md:py-28">
          <div className="max-w-6xl mx-auto px-6">
            <Reveal className="text-center max-w-xl mx-auto mb-16">
              <span className={eyebrow}>How It Works</span>
              <h2 className="font-serif-display text-4xl md:text-5xl">Four calm steps</h2>
            </Reveal>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
              <div className="hidden md:block absolute top-6 left-[12%] right-[12%] h-px bg-gradient-to-r from-transparent via-[#c9a064]/60 to-transparent" aria-hidden="true" />
              {STEPS.map(([t, d], i) => (
                <Reveal key={t} delay={i * 0.08} className="relative text-center">
                  <div className="mx-auto w-12 h-12 rounded-full bg-[#1c1712] text-[#e6c993] font-serif-display text-lg flex items-center justify-center ring-8 ring-[#fcfaf6] relative">{i + 1}</div>
                  <h3 className="font-serif-display text-xl mt-5 mb-2">{t}</h3>
                  <p className="text-sm text-[#615243] leading-relaxed">{d}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* HOTELS & RESTAURANTS */}
        <section id="gallery" className="relative py-24 md:py-32 bg-[#1c1712] text-[#fcfaf6] kk-grain overflow-hidden">
          <div className="relative max-w-6xl mx-auto px-6">
            <Reveal className="max-w-2xl mb-16">
              <span className={`${eyebrow} !text-[#d8b98a]`}>On The Ground</span>
              <h2 className="font-serif-display text-4xl md:text-5xl leading-tight">Pest control for hotels &amp; restaurants</h2>
              <p className="text-[#cbbca8] leading-relaxed mt-5">Discreet, after-hours treatment around live kitchens — safe for food-preparation zones and aligned with dining-hygiene practice.</p>
            </Reveal>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {GALLERY.map((g, i) => (
                <Reveal key={g.caption} delay={i * 0.1}>
                  <figure data-testid={`gallery-item-${i + 1}`} className="group relative aspect-[4/5] rounded-3xl overflow-hidden ring-1 ring-white/10">
                    <img src={g.img} alt={g.alt} loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    <figcaption className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-[#1c1712]/95 via-[#1c1712]/50 to-transparent">
                      <span className="text-[10px] uppercase tracking-[0.18em] text-[#e6c993] font-semibold block mb-1">{g.tag}</span>
                      <p className="font-serif-display text-2xl">{g.caption}</p>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* WHY US */}
        <section id="why-us" className="py-24 md:py-32">
          <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-14">
            <Reveal className="lg:col-span-5 lg:sticky lg:top-32 self-start">
              <span className={eyebrow}>Our Service Rules</span>
              <h2 className="font-serif-display text-4xl md:text-5xl leading-tight mb-6">Built on honest execution</h2>
              <p className="text-[#615243] leading-relaxed mb-8">Strict safety principles and clear rules, so you always know what we are doing in your space.</p>
              <a href="#booking" className={`${gold} inline-block px-7 py-4`}>Book Your Visit</a>
            </Reveal>
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {STANDARDS.map(({ icon: Icon, title, desc }, i) => (
                <Reveal key={title} delay={i * 0.08}>
                  <div data-testid={`standard-${i + 1}`} className="h-full p-7 bg-white border border-[#e9e1d3] rounded-3xl hover:border-[#c9a064] transition-colors">
                    <span className="w-11 h-11 rounded-full bg-[#f3ead9] text-[#a87942] flex items-center justify-center mb-5"><Icon className="w-5 h-5" /></span>
                    <h3 className="font-serif-display text-xl font-bold mb-2">{title}</h3>
                    <p className="text-sm text-[#615243] leading-relaxed">{desc}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* FEEDBACK */}
        <section id="feedback" className="py-24 md:py-32 bg-[#f8f4ed]">
          <div className="max-w-6xl mx-auto px-6">
            <Reveal className="max-w-xl mx-auto text-center mb-14">
              <span className={eyebrow}>Client Testimonials</span>
              <h2 className="font-serif-display text-4xl">Homeowner &amp; restaurant reviews</h2>
            </Reveal>
            {reviews === null ? (
              <p data-testid="reviews-loading" className="text-center text-xs text-[#716252]">Loading reviews…</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {displayedReviews.map((r, i) => (
                  <Reveal key={r.id} delay={i * 0.08}>
                    <figure data-testid={`review-card-${r.id}`} className="h-full bg-white border border-[#e9e1d3] rounded-3xl p-8 flex flex-col justify-between shadow-sm">
                      <div>
                        {r.rating ? (
                          <div className="flex gap-1 mb-5" aria-label={`${r.rating} out of 5 stars`}>
                            {[1, 2, 3, 4, 5].map((n) => <Star key={n} className={`w-4 h-4 ${n <= r.rating ? "fill-[#c9a064] text-[#c9a064]" : "fill-[#e9e1d3] text-[#e9e1d3]"}`} />)}
                          </div>
                        ) : null}
                        <span className="font-serif-display text-5xl text-[#c9a064] leading-none block h-8" aria-hidden="true">“</span>
                        <blockquote className="text-[15px] leading-relaxed mb-6">{r.text}</blockquote>
                      </div>
                      <figcaption>
                        <p className="text-xs font-bold uppercase tracking-[0.14em]">{r.name || "Verified customer"}</p>
                        {r.location && r.service ? <p className="text-[11px] text-[#a87942] mt-1">{r.location} · {r.service}</p> : null}
                      </figcaption>
                    </figure>
                  </Reveal>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="py-24 md:py-28">
          <div className="max-w-3xl mx-auto px-6">
            <Reveal className="text-center mb-12">
              <span className={eyebrow}>Good To Know</span>
              <h2 className="font-serif-display text-4xl md:text-5xl">Common questions</h2>
            </Reveal>
            <div className="divide-y divide-[#e9e1d3] border-y border-[#e9e1d3]">
              {FAQ.map(([q, a]) => (
                <details key={q} className="kk-faq group py-5">
                  <summary className="flex items-center justify-between gap-6 font-serif-display text-xl">
                    {q}<Plus className="kk-plus w-5 h-5 text-[#a87942] shrink-0 transition-transform" />
                  </summary>
                  <p className="text-[#615243] leading-relaxed mt-3 pr-10">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* BOOKING */}
        <section id="booking" className="relative py-24 md:py-32 bg-[#1c1712] text-[#fcfaf6] kk-grain overflow-hidden">
          <div className="absolute -bottom-40 -left-40 w-[560px] h-[560px] rounded-full bg-[#a87942]/15 blur-3xl" aria-hidden="true" />
          <div className="relative max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <Reveal className="lg:col-span-5">
              <span className={`${eyebrow} !text-[#d8b98a]`}>Reserve An Appointment</span>
              <h2 className="font-serif-display text-4xl md:text-5xl leading-tight mb-6">Book your visit</h2>
              <p className="text-[#cbbca8] leading-relaxed mb-10">Tell us where and when. Our Chandigarh dispatch desk will call to confirm your slot and quote.</p>
              <div className="space-y-4">
                <a href={TEL} data-testid="footer-call-btn" className={`${gold} w-full sm:w-auto px-8 py-4 inline-flex items-center justify-center gap-2`}><Phone className="w-4 h-4" /> Tap To Call</a>
                <a href={waLink} target="_blank" rel="noopener noreferrer" data-testid="footer-whatsapp-btn" className="w-full sm:w-auto border border-white/25 hover:border-[#d8b98a] text-white text-xs font-semibold uppercase tracking-[0.14em] rounded-full px-8 py-4 inline-flex items-center justify-center gap-2 transition-colors sm:ml-3">
                  <MessageCircle className="w-4 h-4" /> Chat With Us
                </a>
              </div>
              <p data-testid="contact-area" className="text-sm text-[#cbbca8] mt-10 flex items-start gap-2"><MapPin className="w-4 h-4 mt-0.5 text-[#c9a064] shrink-0" />Every sector of Chandigarh — homes, flats, cafes, restaurants &amp; commercial kitchens.</p>
            </Reveal>

            <Reveal delay={0.1} className="lg:col-span-7">
              <div className="bg-[#fcfaf6] text-[#2b241d] rounded-[28px] p-7 md:p-10 shadow-2xl shadow-black/40">
                {booked ? (
                  <div data-testid="booking-confirmation" className="text-center py-6">
                    <CheckCircle2 className={`w-14 h-14 mx-auto mb-4 ${cancelled ? "text-[#a89988]" : "text-[#a87942]"}`} />
                    <h3 className="font-serif-display text-3xl mb-3">{cancelled ? "Visit Cancelled" : rescheduled ? "Reschedule Request Sent" : "Visit Request Received"}</h3>
                    {cancelled ? (
                      <>
                        <p className="text-sm text-[#615243] leading-relaxed max-w-md mx-auto">Your visit request for {booked.treatment_type} on {booked.preferred_date} has been cancelled. No technician will visit.</p>
                        <button type="button" data-testid="book-again-after-cancel-btn" onClick={reset} className={`${ghost} mt-8 px-7 py-3.5`}>Book A New Visit</button>
                      </>
                    ) : showCancel ? (
                      <div data-testid="cancel-confirm-box" className="mt-6 max-w-md mx-auto bg-white border border-[#e2d6c5] rounded-2xl p-6">
                        <p className="text-sm font-semibold mb-1">Cancel this visit request?</p>
                        <p className="text-xs text-[#615243] mb-5">{booked.treatment_type} on {booked.preferred_date} ({booked.preferred_slot}) — no technician will visit after cancelling.</p>
                        <div className="flex gap-3 justify-center">
                          <button type="button" data-testid="cancel-confirm-btn" onClick={handleCancel} disabled={cancelSubmitting} className="bg-[#7c2d2d] hover:bg-[#5b1f1f] disabled:opacity-60 text-white text-xs font-semibold uppercase tracking-[0.14em] px-6 py-3 rounded-full transition-colors">{cancelSubmitting ? "Cancelling…" : "Yes, Cancel Visit"}</button>
                          <button type="button" data-testid="cancel-back-btn" onClick={() => setShowCancel(false)} className={`${ghost} px-6 py-3`}>Keep My Visit</button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="text-sm text-[#615243] leading-relaxed max-w-md mx-auto">Thank you, {booked.name}. Our dispatch desk will call {booked.phone} shortly to confirm your {booked.treatment_type} on {booked.preferred_date} ({booked.preferred_slot}). Your exact quote is confirmed on that call.</p>
                        {showReschedule ? (
                          <form data-testid="reschedule-form" onSubmit={handleReschedule} className="mt-8 max-w-md mx-auto bg-white border border-[#e2d6c5] rounded-2xl p-6 text-left space-y-4">
                            <p className={eyebrow}>Request A Date Change</p>
                            <div className="grid grid-cols-2 gap-3">
                              <div><label htmlFor="rs-date" className={lbl}>New Date</label><input id="rs-date" data-testid="reschedule-date-input" type="date" required min={today()} value={rsDate} onChange={(e) => setRsDate(e.target.value)} className={inp} /></div>
                              <div><label htmlFor="rs-slot" className={lbl}>New Slot</label><select id="rs-slot" data-testid="reschedule-slot-select" value={rsSlot} onChange={(e) => setRsSlot(e.target.value)} className={inp}>{SLOTS.map((s) => <option key={s}>{s}</option>)}</select></div>
                            </div>
                            <div className="flex gap-3">
                              <button type="submit" data-testid="reschedule-submit-btn" disabled={rsSubmitting} className={`${gold} flex-1 py-3.5`}>{rsSubmitting ? "Sending…" : "Send Request"}</button>
                              <button type="button" data-testid="reschedule-cancel-btn" onClick={() => setShowReschedule(false)} className={`${ghost} px-5 py-3.5`}>Keep Current</button>
                            </div>
                          </form>
                        ) : (
                          <div className="mt-8 flex flex-wrap justify-center gap-3">
                            <a href={TEL} data-testid="confirmation-call-btn" className={`${gold} px-6 py-3.5 inline-flex items-center gap-2`}><Phone className="w-4 h-4" /> Call Us Now</a>
                            {!rescheduled && <button type="button" data-testid="reschedule-open-btn" onClick={() => setShowReschedule(true)} className={`${ghost} px-6 py-3.5 inline-flex items-center gap-2`}><CalendarClock className="w-4 h-4" /> Change Date</button>}
                            <button type="button" data-testid="cancel-open-btn" onClick={() => setShowCancel(true)} className={`${ghost} hover:!border-[#7c2d2d] hover:text-[#7c2d2d] px-6 py-3.5`}>Cancel Visit</button>
                            <button type="button" data-testid="book-another-btn" onClick={reset} className={`${ghost} px-6 py-3.5`}>Book Another</button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                ) : (
                  <form data-testid="booking-form" className="space-y-5" onSubmit={handleSubmit}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div><label htmlFor="bk-name" className={lbl}>Customer Name</label><input id="bk-name" data-testid="booking-name-input" type="text" required minLength={2} maxLength={80} autoComplete="name" value={form.name} onChange={set("name")} placeholder="e.g. Ananya Sharma" className={inp} /></div>
                      <div><label htmlFor="bk-phone" className={lbl}>Contact Phone</label><input id="bk-phone" data-testid="booking-phone-input" type="tel" required minLength={8} maxLength={20} autoComplete="tel" value={form.phone} onChange={set("phone")} placeholder="e.g. 98140 12345" className={inp} /></div>
                    </div>
                    <div><label htmlFor="bk-address" className={lbl}>Premises Address (Chandigarh)</label><input id="bk-address" data-testid="booking-address-input" type="text" required minLength={5} maxLength={300} autoComplete="street-address" value={form.address} onChange={set("address")} placeholder="SCO or House No., Sector, Chandigarh" className={inp} /></div>
                    <div><label htmlFor="bk-treatment" className={lbl}>Treatment Type</label><select id="bk-treatment" data-testid="booking-treatment-select" value={form.treatment_type} onChange={set("treatment_type")} className={inp}>{TREATMENTS.map((t) => <option key={t}>{t}</option>)}</select></div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div><label htmlFor="bk-date" className={lbl}>Preferred Date</label><input id="bk-date" data-testid="booking-date-input" type="date" required min={today()} value={form.preferred_date} onChange={set("preferred_date")} className={inp} /></div>
                      <div><label htmlFor="bk-slot" className={lbl}>Time Slot</label><select id="bk-slot" data-testid="booking-slot-select" value={form.preferred_slot} onChange={set("preferred_slot")} className={inp}>{SLOTS.map((s) => <option key={s}>{s}</option>)}</select></div>
                    </div>
                    <button type="submit" data-testid="booking-submit-btn" disabled={submitting} className={`${gold} w-full py-4 text-[13px]`}>{submitting ? "Submitting…" : "Submit Booking Details"}</button>
                    <p className="text-[11px] text-[#716252] text-center">No payment now. We call to confirm your slot and quote.</p>
                  </form>
                )}
              </div>
            </Reveal>
          </div>
        </section>

        {/* FOOTER */}
        <footer data-testid="site-footer" className="bg-[#120f0c] text-[#a89988] py-12">
          <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6 text-xs">
            <Logo light />
            <span>Dedicated to children, pets, and food hygiene safety · Chandigarh</span>
            <a href="/owner/login" data-testid="owner-login-link" className="hover:text-white transition-colors underline underline-offset-4">Owner</a>
          </div>
        </footer>

        {/* MOBILE STICKY ACTION BAR */}
        <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#1c1712]/95 backdrop-blur-xl border-t border-white/10 px-4 py-3 grid grid-cols-3 gap-3" style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
          <a href={TEL} aria-label="Call us" className="flex items-center justify-center gap-2 text-white text-xs font-semibold uppercase tracking-wider border border-white/20 rounded-full py-3"><Phone className="w-4 h-4" />Call</a>
          <a href="#booking" className={`${gold} flex items-center justify-center py-3`}>Book Visit</a>
          <a href={waLink} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp us" className="flex items-center justify-center gap-2 text-white text-xs font-semibold uppercase tracking-wider border border-white/20 rounded-full py-3"><MessageCircle className="w-4 h-4" />Chat</a>
        </div>
      </div>
    </MotionConfig>
  );
}
