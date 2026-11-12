import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Phone, MessageCircle, CheckCircle2, Star, CalendarClock } from "lucide-react";
import { api, formatApiErrorDetail } from "../lib/api";

const PHONE = process.env.REACT_APP_PHONE || "";
const WHATSAPP = process.env.REACT_APP_WHATSAPP || "";
const waLink = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(
  "Hi KeedaKleen, I would like to book a pest control visit in Chandigarh."
)}`;

const IMAGES = {
  hero: "https://images.unsplash.com/photo-1581578017093-cd30fce4eeb7?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzB8MHwxfHNlYXJjaHwxfHxwZXN0JTIwY29udHJvbCUyMHRlY2huaWNpYW58ZW58MHx8fHwxNzk0MjE2ODYzfDA&ixlib=rb-4.1.0&q=85",
  service1: "https://images.unsplash.com/photo-1757387240036-d7eb9b096c40?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxOTB8MHwxfHNlYXJjaHwyfHxwZXN0JTIwY29udHJvbCUyMHRlY2huaWNpYW4lMjBob21lJTIwa2l0Y2hlbnxlbnwwfHx8fDE3OTQyMTY4NDV8MA&ixlib=rb-4.1.0&q=85",
  service2: "https://images.unsplash.com/photo-1609561515089-91b7fa540820?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDN8MHwxfHNlYXJjaHwxfHx0ZXJtaXRlJTIwd29vZCUyMGluc3BlY3Rpb258ZW58MHx8fHwxNzk0MjE2ODQ1fDA&ixlib=rb-4.1.0&q=85",
  service3: "https://images.unsplash.com/photo-1771360963016-1408c2de12c4?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1OTN8MHwxfHNlYXJjaHwyfHxyZXN0YXVyYW50JTIwY29tbWVyY2lhbCUyMGtpdGNoZW58ZW58MHx8fHwxNzk0MjE2ODUzfDA&ixlib=rb-4.1.0&q=85",
};

const GALLERY = [
  {
    img: "https://images.unsplash.com/photo-1600565193348-f74bd3c7ccdf?crop=entropy&cs=srgb&fm=jpg&q=85&w=900",
    alt: "Pest treatment carried out around live restaurant cooking lines",
    caption: "Restaurant Kitchen Lines",
    tag: "After-Hours Treatment",
  },
  {
    img: "https://images.unsplash.com/photo-1577219491135-ce391730fb2c?crop=entropy&cs=srgb&fm=jpg&q=85&w=900",
    alt: "Hotel kitchen plating station kept hygienic through scheduled pest control",
    caption: "Hotel Kitchen Stations",
    tag: "HACCP Compliant",
  },
  {
    img: "https://images.unsplash.com/photo-1581578017093-cd30fce4eeb7?crop=entropy&cs=srgb&fm=jpg&q=85&w=900",
    alt: "Technician in mask, goggles and gloves applying targeted pest treatment",
    caption: "Targeted Spray Application",
    tag: "Certified Technician",
  },
];

const SERVICES = [
  {
    img: IMAGES.service1,
    alt: "Hygienic kitchen drawer treatment with precision gel applicator",
    caption: "Precision Gel Dot Application",
    title: "Residential Roach Defense",
    desc: "Odorless gel matrices placed directly into nesting crevices without vacating.",
    rule: "2-Hour Visit",
    price: "Custom Quote",
  },
  {
    img: IMAGES.service2,
    alt: "Subtle skirting board treatment protecting wooden door frames",
    caption: "Wood Preservation Drill",
    title: "Termite Barrier Seal",
    desc: "Sub-surface fluid injection forming an impenetrable perimeter under woodwork.",
    rule: "3-Year Written Seal",
    price: "Custom Quote",
  },
  {
    img: IMAGES.service3,
    alt: "Restaurant kitchen safety inspection and sanitary reporting",
    caption: "HACCP Dining Hygiene",
    title: "Commercial Kitchen Protocol",
    desc: "Discreet night-time clearance tailored for Chandigarh dining establishments.",
    rule: "Night Operational",
    price: "Custom Contract",
  },
];

const STANDARDS = [
  { n: "I", title: "Kid & Pet Sanctuary", desc: "Zero harmful airborne sprays. We use targeted baits that remain inert to humans." },
  { n: "II", title: "Prompt Same-Day Crew", desc: "Swift response throughout all sectors of Chandigarh without delay." },
  { n: "III", title: "Assured Re-Visit", desc: "Complete satisfaction backing every single residential or commercial contract." },
  { n: "IV", title: "Transparent Invoicing", desc: "Fixed rates and clear scope before our technician begins the work." },
];

const SUPPLIED_FEEDBACK = [
  {
    id: "supplied-1",
    text: "The person did a good job. He was very nice & courteous and went about his job well. Overall, good work.",
  },
  {
    id: "supplied-2",
    text: "Thank you for the excellent pest control service. You were punctual, knowledgeable, and very thorough in your work. I appreciate how clearly you explained the process and made sure every area was treated properly. Your professionalism and attention to detail made a big difference, and the results speak for themselves. Great job!",
  },
  {
    id: "supplied-3",
    text: "Very polite and nice Mr Arjun Singh. Completely focused on the job in hand and did extra check to ensure no point is left.",
  },
];

const TREATMENTS = [
  "Cockroach Gel Treatment",
  "Sub-Terranean Termite Defense",
  "Commercial Kitchen Protocol",
  "Rodent Barrier Extermination",
];

const SLOTS = ["Morning (9 AM – 12 PM)", "Afternoon (12 – 4 PM)", "Evening (4 – 7 PM)"];

function today() {
  const d = new Date();
  return d.toISOString().split("T")[0];
}

export default function Landing() {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    treatment_type: TREATMENTS[0],
    preferred_date: "",
    preferred_slot: SLOTS[0],
  });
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

  async function handleCancel() {
    if (cancelSubmitting || !booked) return;
    setCancelSubmitting(true);
    try {
      await api.post(`/enquiries/${booked.id}/cancel`);
      setCancelled(true);
      setShowCancel(false);
      toast.success("Your visit request has been cancelled.");
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail));
    } finally {
      setCancelSubmitting(false);
    }
  }

  useEffect(() => {
    api.get("/reviews").then(({ data }) => setReviews(data)).catch(() => setReviews([]));
  }, []);

  async function handleReschedule(e) {
    e.preventDefault();
    if (rsSubmitting || !booked) return;
    setRsSubmitting(true);
    try {
      const { data } = await api.post(`/enquiries/${booked.id}/reschedule`, { new_date: rsDate, new_slot: rsSlot });
      setBooked(data);
      setRescheduled(true);
      setShowReschedule(false);
      toast.success("Reschedule request sent. We will call you to confirm the new time.");
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail));
    } finally {
      setRsSubmitting(false);
    }
  }

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const displayedReviews = reviews?.length ? reviews : SUPPLIED_FEEDBACK;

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
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div style={{ backgroundColor: "#fcfaf6", color: "#2b241d", minHeight: "100vh" }} className="bg-[#fcfaf6] text-[#2b241d] antialiased selection:bg-[#c28e4e] selection:text-white">
      {/* NAV */}
      <header data-testid="site-header" className="sticky top-0 z-50 bg-[#fcfaf6]/95 backdrop-blur-md border-b border-[#e9e1d3]">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
          <a href="#top" data-testid="brand-logo-link" className="flex items-center gap-3">
            <svg className="w-8 h-8 text-[#a87942]" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <circle cx="16" cy="16" r="14" stroke="#a87942" strokeWidth="1.5" />
              <path className="kk-draw" pathLength="1" d="M11 10V22M11 16L15 11M11 16L15 21M17 10V22M17 16L21 11M17 16L21 21" stroke="#2b241d" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <div className="flex flex-col">
              <span data-testid="brand-name" className="font-serif-display text-2xl font-bold tracking-tight text-[#2b241d] leading-none">KeedaKleen</span>
              <span data-testid="brand-tagline" className="text-[10px] tracking-[0.14em] uppercase text-[#a87942] font-semibold">Safe for family. Sure against pests.</span>
            </div>
          </a>
          <div className="flex items-center gap-4">
            <a href="#services" data-testid="nav-treatments-link" className="hidden md:inline-block text-xs uppercase tracking-[0.14em] text-[#716252] hover:text-[#2b241d] transition-colors">Treatments</a>
            <a href="#why-us" data-testid="nav-why-us-link" className="hidden md:inline-block text-xs uppercase tracking-[0.14em] text-[#716252] hover:text-[#2b241d] transition-colors">Our Standard</a>
            <a href="#booking" data-testid="nav-request-service-btn" className="bg-[#2b241d] hover:bg-[#a87942] text-[#fcfaf6] text-xs uppercase tracking-[0.14em] px-5 py-3 rounded transition-colors shadow-md">
              Request Service
            </a>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section id="top" className="py-20 md:py-28 border-b border-[#e9e1d3]">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7">
              <span data-testid="hero-service-area" className="text-xs uppercase tracking-[0.16em] text-[#a87942] font-bold block mb-4">All Chandigarh Sectors</span>
              <h1 className="font-serif-display text-5xl md:text-6xl lg:text-7xl font-normal leading-[1.0] text-[#2b241d] mb-6">
                <span className="kk-ln"><span>Pure Living Spaces.</span></span>
                <span className="kk-ln"><span>Zero Pest Intrusion.</span></span>
              </h1>
              <p data-testid="hero-differentiator" className="kk-fade text-lg text-[#615243] leading-relaxed mb-8 max-w-xl">
                Safe for kids and pets, fast same-day service, and guaranteed results under clear service rules across Chandigarh.
              </p>
              <div className="kk-fade flex flex-wrap items-center gap-4">
                <a href="#booking" data-testid="hero-book-btn" className="bg-[#a87942] hover:bg-[#2b241d] text-white font-medium text-xs uppercase tracking-[0.14em] px-7 py-4 rounded transition-colors shadow-lg shadow-[#a87942]/20">
                  Schedule An Inspection
                </a>
                <a href={waLink} target="_blank" rel="noopener noreferrer" data-testid="hero-whatsapp-btn" className="border border-[#d1c2ad] hover:border-[#2b241d] text-[#2b241d] text-xs uppercase tracking-[0.14em] px-6 py-4 rounded transition-colors inline-flex items-center gap-2">
                  <MessageCircle className="w-4 h-4" /> Direct WhatsApp
                </a>
              </div>
            </div>
            <div className="lg:col-span-5">
              <figure className="kk-wipe relative aspect-[4/5] bg-[#ebdcc8] rounded-lg overflow-hidden border border-[#decfba] shadow-xl">
                <img src={IMAGES.hero} alt="Certified pest technician calmly preparing clean odorless gel in a bright family living room" className="absolute inset-0 w-full h-full object-cover" loading="eager" />
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <div data-testid="hero-media-caption" className="relative z-10 bg-[#fcfaf6]/90 backdrop-blur-sm p-4 rounded border border-[#e0d2c0] w-full">
                    <span className="text-[10px] uppercase tracking-[0.14em] text-[#a87942] block font-semibold mb-1">Standard of Care</span>
                    <p className="text-xs text-[#2b241d] font-medium">Bayer-certified eco gel matrices safe for indoor infants &amp; pets.</p>
                  </div>
                </div>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <section className="bg-[#2b241d] text-[#fcfaf6] py-4 border-b border-[#3d3329] overflow-hidden text-xs uppercase tracking-[0.18em]" aria-hidden="true">
        <div className="kk-mq">
          {[0, 1].map((i) => (
            <div key={i} className="flex items-center gap-10 pr-10">
              <span>Family Safe Chemistry</span> <span>/</span>
              <span>Same Day Chandigarh Dispatch</span> <span>/</span>
              <span>Guaranteed Eradication</span> <span>/</span>
              <span>Food-Safety Compliant</span> <span>/</span>
            </div>
          ))}
        </div>
      </section>

      {/* SERVICES */}
      <section id="services" className="py-24 md:py-32 bg-[#f8f4ed] border-b border-[#e9e1d3]">
        <div className="max-w-6xl mx-auto px-6">
          <div className="max-w-2xl mb-16">
            <span className="text-xs uppercase tracking-[0.14em] text-[#a87942] font-semibold block mb-2">Refined Protection</span>
            <h2 className="font-serif-display text-3xl md:text-5xl text-[#2b241d]">Signature Treatment Suites</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {SERVICES.map((s, i) => (
              <div key={s.title} data-testid={`service-card-${i + 1}`} className="bg-[#fcfaf6] border border-[#e5dcd0] p-6 rounded-lg flex flex-col justify-between">
                <div>
                  <figure className="relative aspect-[16/10] bg-[#ebdcc8] mb-5 rounded overflow-hidden">
                    <img src={s.img} alt={s.alt} className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
                    <figcaption className="absolute bottom-0 left-0 right-0 p-4 text-[10px] uppercase tracking-[0.14em] text-[#fcfaf6] bg-[#2b241d]/60 backdrop-blur-sm">{s.caption}</figcaption>
                  </figure>
                  <h3 data-testid={`service-title-${i + 1}`} className="font-serif-display text-2xl text-[#2b241d] mb-2">{s.title}</h3>
                  <p className="text-xs text-[#615243] leading-relaxed mb-4">{s.desc}</p>
                </div>
                <div className="pt-4 border-t border-[#ebdcc8] flex justify-between text-xs text-[#a87942]">
                  <span>{s.rule}</span>
                  <span className="font-bold">{s.price}</span>
                </div>
              </div>
            ))}
          </div>
          <p data-testid="services-sample-note" className="text-[11px] text-[#716252] mt-6 italic">Rates vary by property area and treatment type — your exact quote is confirmed on call before any visit.</p>
        </div>
      </section>

      {/* HOTEL & RESTAURANT GALLERY */}
      <section id="gallery" className="py-24 md:py-32 border-b border-[#e9e1d3]">
        <div className="max-w-6xl mx-auto px-6">
          <div className="max-w-2xl mb-16">
            <span className="text-xs uppercase tracking-[0.14em] text-[#a87942] font-semibold block mb-2">On The Ground</span>
            <h2 className="font-serif-display text-3xl md:text-5xl text-[#2b241d]">Pest Control for Hotels &amp; Restaurants</h2>
            <p className="text-sm text-[#615243] leading-relaxed mt-4">
              Discreet, after-hours treatment around live kitchens — safe for food-preparation zones and compliant with dining-hygiene standards.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {GALLERY.map((g, i) => (
              <figure key={i} data-testid={`gallery-item-${i + 1}`} className="group relative aspect-[4/5] bg-[#ebdcc8] rounded-lg overflow-hidden border border-[#decfba] shadow-lg">
                <img src={g.img} alt={g.alt} loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <figcaption className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[#241e18]/85 via-[#241e18]/40 to-transparent">
                  <span className="text-[10px] uppercase tracking-[0.14em] text-[#d8b98a] font-semibold block mb-1">{g.tag}</span>
                  <p className="font-serif-display text-xl text-[#fcfaf6]">{g.caption}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* WHY US */}
      <section id="why-us" className="py-24 md:py-32 border-b border-[#e9e1d3]">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-5">
              <span className="text-xs uppercase tracking-[0.14em] text-[#a87942] font-semibold block mb-2">Our Service Rules</span>
              <h2 className="font-serif-display text-3xl md:text-5xl text-[#2b241d] mb-6">Built on Honest Execution</h2>
              <p className="text-sm text-[#615243] leading-relaxed">
                We operate with strict safety principles to guarantee your peace of mind and pristine premises.
              </p>
            </div>
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {STANDARDS.map((s) => (
                <div key={s.n} data-testid={`standard-${s.n}`} className="p-6 bg-[#f8f4ed] rounded-lg border border-[#e5dcd0]">
                  <span className="text-xs text-[#a87942] font-bold uppercase tracking-widest block mb-1">Standard {s.n}</span>
                  <h3 className="font-serif-display text-xl font-bold mb-2">{s.title}</h3>
                  <p className="text-xs text-[#615243] leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FEEDBACK */}
      <section id="feedback" className="py-24 md:py-32 bg-[#fcfaf6] border-b border-[#e9e1d3]">
        <div className="max-w-6xl mx-auto px-6">
          <div className="max-w-xl mx-auto text-center mb-12">
            <span className="text-xs uppercase tracking-[0.14em] text-[#a87942] font-semibold block mb-2">Client Testimonials</span>
            <h2 className="font-serif-display text-3xl md:text-4xl text-[#2b241d]">Homeowner &amp; Restaurant Reviews</h2>
          </div>
          {reviews === null ? (
            <p data-testid="reviews-loading" className="text-center text-xs text-[#716252]">Loading reviews…</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {displayedReviews.map((r) => (
                <figure key={r.id} data-testid={`review-card-${r.id}`} className="bg-[#f8f4ed] border border-[#e2d6c5] rounded-lg p-6 shadow-sm flex flex-col justify-between">
                  <div>
                    {r.rating ? (
                      <div className="flex items-center gap-1 mb-4" aria-label={`${r.rating} out of 5 stars`}>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star key={n} data-testid={`review-star-${r.id}-${n}`} className={`w-4 h-4 ${n <= r.rating ? "fill-[#a87942] text-[#a87942]" : "fill-[#e2d6c5] text-[#e2d6c5]"}`} />
                        ))}
                      </div>
                    ) : null}
                    <blockquote className="text-sm text-[#2b241d] leading-relaxed mb-4">“{r.text}”</blockquote>
                  </div>
                  <figcaption>
                    <p className="text-xs font-bold text-[#2b241d] uppercase tracking-[0.12em]">{r.name || "Customer feedback"}</p>
                    {r.location && r.service ? (
                      <p className="text-[11px] text-[#a87942] mt-0.5">{r.location} · {r.service}</p>
                    ) : null}
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* BOOKING */}
      <section id="booking" className="py-24 md:py-32">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-12">
            <span className="text-xs uppercase tracking-[0.14em] text-[#a87942] font-semibold block mb-2">Reserve An Appointment</span>
            <h2 className="font-serif-display text-4xl md:text-5xl text-[#2b241d]">Book Your Visit</h2>
            <p className="text-xs text-[#716252] mt-3">Receive immediate confirmation from our Chandigarh dispatch desk.</p>
          </div>

          <div className="bg-[#f8f4ed] border border-[#e5dcd0] p-8 md:p-12 rounded-xl shadow-md">
            {booked ? (
              <div data-testid="booking-confirmation" className="text-center py-8">
                <CheckCircle2 className={`w-12 h-12 mx-auto mb-4 ${cancelled ? "text-[#a89988]" : "text-[#a87942]"}`} />
                <h3 className="font-serif-display text-2xl text-[#2b241d] mb-2">{cancelled ? "Visit Cancelled" : rescheduled ? "Reschedule Request Sent" : "Visit Request Received"}</h3>
                {cancelled ? (
                  <div>
                    <p className="text-sm text-[#615243] leading-relaxed max-w-md mx-auto">
                      Your visit request for {booked.treatment_type} on {booked.preferred_date} has been cancelled. No technician will visit.
                    </p>
                    <button type="button" data-testid="book-again-after-cancel-btn" onClick={() => { setBooked(null); setCancelled(false); setRescheduled(false); setForm({ name: "", phone: "", address: "", treatment_type: TREATMENTS[0], preferred_date: "", preferred_slot: SLOTS[0] }); }} className="mt-8 border border-[#d1c2ad] hover:border-[#2b241d] text-[#2b241d] text-xs uppercase tracking-[0.14em] px-6 py-3 rounded transition-colors">
                      Book A New Visit
                    </button>
                  </div>
                ) : showCancel ? (
                  <div data-testid="cancel-confirm-box" className="mt-6 max-w-md mx-auto bg-[#fcfaf6] border border-[#e2d6c5] rounded-lg p-6">
                    <p className="text-sm text-[#2b241d] font-medium mb-1">Cancel this visit request?</p>
                    <p className="text-xs text-[#615243] mb-5">{booked.treatment_type} on {booked.preferred_date} ({booked.preferred_slot}) — no technician will visit after cancelling.</p>
                    <div className="flex gap-3 justify-center">
                      <button type="button" data-testid="cancel-confirm-btn" onClick={handleCancel} disabled={cancelSubmitting} className="bg-[#7c2d2d] hover:bg-[#5b1f1f] disabled:opacity-60 text-white text-xs uppercase tracking-[0.14em] px-6 py-3 rounded transition-colors">
                        {cancelSubmitting ? "Cancelling…" : "Yes, Cancel Visit"}
                      </button>
                      <button type="button" data-testid="cancel-back-btn" onClick={() => setShowCancel(false)} className="border border-[#d1c2ad] hover:border-[#2b241d] text-[#2b241d] text-xs uppercase tracking-[0.14em] px-6 py-3 rounded transition-colors">
                        Keep My Visit
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                <p className="text-sm text-[#615243] leading-relaxed max-w-md mx-auto">
                  Thank you, {booked.name}. Our Chandigarh dispatch desk will call {booked.phone} shortly to confirm your {booked.treatment_type} on {booked.preferred_date} ({booked.preferred_slot}). Your exact quote depends on the property area and treatment type, confirmed on that call.
                </p>

                {showReschedule ? (
                  <form data-testid="reschedule-form" onSubmit={handleReschedule} className="mt-8 max-w-md mx-auto bg-[#fcfaf6] border border-[#e2d6c5] rounded-lg p-6 text-left space-y-4">
                    <p className="text-xs uppercase tracking-[0.14em] text-[#a87942] font-semibold">Request A Date Change</p>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="rs-date" className="block text-xs uppercase tracking-[0.14em] text-[#615243] mb-2 font-medium">New Date</label>
                        <input id="rs-date" data-testid="reschedule-date-input" type="date" required min={today()} value={rsDate} onChange={(e) => setRsDate(e.target.value)} className="w-full bg-[#fcfaf6] border border-[#d8ccbc] focus:border-[#a87942] text-[#2b241d] text-sm px-4 py-3 rounded outline-none transition-colors" />
                      </div>
                      <div>
                        <label htmlFor="rs-slot" className="block text-xs uppercase tracking-[0.14em] text-[#615243] mb-2 font-medium">New Slot</label>
                        <select id="rs-slot" data-testid="reschedule-slot-select" value={rsSlot} onChange={(e) => setRsSlot(e.target.value)} className="w-full bg-[#fcfaf6] border border-[#d8ccbc] focus:border-[#a87942] text-[#2b241d] text-sm px-4 py-3 rounded outline-none transition-colors">
                          {SLOTS.map((s) => <option key={s}>{s}</option>)}
                        </select>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <button type="submit" data-testid="reschedule-submit-btn" disabled={rsSubmitting} className="flex-1 bg-[#a87942] hover:bg-[#2b241d] disabled:opacity-60 text-white text-xs uppercase tracking-[0.14em] py-3 rounded transition-colors">
                        {rsSubmitting ? "Sending…" : "Send Request"}
                      </button>
                      <button type="button" data-testid="reschedule-cancel-btn" onClick={() => setShowReschedule(false)} className="border border-[#d1c2ad] hover:border-[#2b241d] text-[#2b241d] text-xs uppercase tracking-[0.14em] px-5 py-3 rounded transition-colors">
                        Keep Current
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="mt-8 flex flex-wrap justify-center gap-4">
                    <a href={`tel:${PHONE}`} data-testid="confirmation-call-btn" className="bg-[#2b241d] hover:bg-[#a87942] text-[#fcfaf6] text-xs uppercase tracking-[0.14em] px-6 py-3 rounded transition-colors inline-flex items-center gap-2">
                      <Phone className="w-4 h-4" /> Call Us Now
                    </a>
                    {!rescheduled && (
                      <button type="button" data-testid="reschedule-open-btn" onClick={() => setShowReschedule(true)} className="border border-[#d1c2ad] hover:border-[#2b241d] text-[#2b241d] text-xs uppercase tracking-[0.14em] px-6 py-3 rounded transition-colors inline-flex items-center gap-2">
                        <CalendarClock className="w-4 h-4" /> Request Date Change
                      </button>
                    )}
                    <button type="button" data-testid="cancel-open-btn" onClick={() => setShowCancel(true)} className="border border-[#d1c2ad] hover:border-[#7c2d2d] hover:text-[#7c2d2d] text-[#615243] text-xs uppercase tracking-[0.14em] px-6 py-3 rounded transition-colors">
                      Cancel Visit
                    </button>
                    <button type="button" data-testid="book-another-btn" onClick={() => { setBooked(null); setRescheduled(false); setForm({ name: "", phone: "", address: "", treatment_type: TREATMENTS[0], preferred_date: "", preferred_slot: SLOTS[0] }); }} className="border border-[#d1c2ad] hover:border-[#2b241d] text-[#2b241d] text-xs uppercase tracking-[0.14em] px-6 py-3 rounded transition-colors">
                      Book Another Visit
                    </button>
                  </div>
                )}
                  </>
                )}
              </div>
            ) : (
              <form data-testid="booking-form" className="space-y-6" onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="bk-name" className="block text-xs uppercase tracking-[0.14em] text-[#615243] mb-2 font-medium">Customer Name</label>
                    <input id="bk-name" data-testid="booking-name-input" type="text" required minLength={2} value={form.name} onChange={set("name")} placeholder="e.g. Ananya Sharma" className="w-full bg-[#fcfaf6] border border-[#d8ccbc] focus:border-[#a87942] text-[#2b241d] text-sm px-4 py-3 rounded outline-none transition-colors" />
                  </div>
                  <div>
                    <label htmlFor="bk-phone" className="block text-xs uppercase tracking-[0.14em] text-[#615243] mb-2 font-medium">Contact Phone</label>
                    <input id="bk-phone" data-testid="booking-phone-input" type="tel" required minLength={8} value={form.phone} onChange={set("phone")} placeholder="e.g. 98140 12345" className="w-full bg-[#fcfaf6] border border-[#d8ccbc] focus:border-[#a87942] text-[#2b241d] text-sm px-4 py-3 rounded outline-none transition-colors" />
                  </div>
                </div>
                <div>
                  <label htmlFor="bk-address" className="block text-xs uppercase tracking-[0.14em] text-[#615243] mb-2 font-medium">Premises Address (Chandigarh)</label>
                  <input id="bk-address" data-testid="booking-address-input" type="text" required minLength={5} value={form.address} onChange={set("address")} placeholder="SCO or House No., Sector, Chandigarh" className="w-full bg-[#fcfaf6] border border-[#d8ccbc] focus:border-[#a87942] text-[#2b241d] text-sm px-4 py-3 rounded outline-none transition-colors" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="bk-treatment" className="block text-xs uppercase tracking-[0.14em] text-[#615243] mb-2 font-medium">Treatment Type</label>
                    <select id="bk-treatment" data-testid="booking-treatment-select" value={form.treatment_type} onChange={set("treatment_type")} className="w-full bg-[#fcfaf6] border border-[#d8ccbc] focus:border-[#a87942] text-[#2b241d] text-sm px-4 py-3 rounded outline-none transition-colors">
                      {TREATMENTS.map((t) => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="bk-date" className="block text-xs uppercase tracking-[0.14em] text-[#615243] mb-2 font-medium">Date</label>
                      <input id="bk-date" data-testid="booking-date-input" type="date" required min={today()} value={form.preferred_date} onChange={set("preferred_date")} className="w-full bg-[#fcfaf6] border border-[#d8ccbc] focus:border-[#a87942] text-[#2b241d] text-sm px-4 py-3 rounded outline-none transition-colors" />
                    </div>
                    <div>
                      <label htmlFor="bk-slot" className="block text-xs uppercase tracking-[0.14em] text-[#615243] mb-2 font-medium">Slot</label>
                      <select id="bk-slot" data-testid="booking-slot-select" value={form.preferred_slot} onChange={set("preferred_slot")} className="w-full bg-[#fcfaf6] border border-[#d8ccbc] focus:border-[#a87942] text-[#2b241d] text-sm px-4 py-3 rounded outline-none transition-colors">
                        {SLOTS.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </div>
                  </div>
                </div>
                <button type="submit" data-testid="booking-submit-btn" disabled={submitting} className="w-full bg-[#2b241d] hover:bg-[#a87942] disabled:opacity-60 text-[#fcfaf6] font-medium text-xs uppercase tracking-[0.16em] py-4 rounded transition-colors shadow">
                  {submitting ? "Submitting…" : "Submit Booking Details"}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* CONTACT / SERVICE AREA */}
      <section id="contact" className="py-16 bg-[#f8f4ed] border-t border-[#e9e1d3]">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
          <div>
            <span className="text-xs uppercase tracking-[0.14em] text-[#a87942] font-semibold block mb-2">Service Area</span>
            <p data-testid="contact-area" className="text-sm text-[#2b241d] font-medium">Every sector of Chandigarh — homes, flats, cafes, restaurants &amp; commercial kitchens.</p>
          </div>
          <div className="text-center">
            <span className="text-xs uppercase tracking-[0.14em] text-[#a87942] font-semibold block mb-2">Call The Dispatch Desk</span>
            <a href={`tel:${PHONE}`} data-testid="footer-call-btn" className="inline-flex items-center gap-2 bg-[#2b241d] hover:bg-[#a87942] text-[#fcfaf6] text-xs uppercase tracking-[0.14em] px-6 py-3 rounded transition-colors">
              <Phone className="w-4 h-4" /> Tap To Call
            </a>
          </div>
          <div className="md:text-right">
            <span className="text-xs uppercase tracking-[0.14em] text-[#a87942] font-semibold block mb-2">WhatsApp</span>
            <a href={waLink} target="_blank" rel="noopener noreferrer" data-testid="footer-whatsapp-btn" className="inline-flex items-center gap-2 border border-[#d1c2ad] hover:border-[#2b241d] text-[#2b241d] text-xs uppercase tracking-[0.14em] px-6 py-3 rounded transition-colors">
              <MessageCircle className="w-4 h-4" /> Chat With Us
            </a>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer data-testid="site-footer" className="bg-[#241e18] text-[#a89988] py-12 border-t border-[#3a3127]">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <span className="font-serif-display text-lg text-[#fcfaf6]">KeedaKleen</span>
            <span>•</span>
            <span>Chandigarh Pest Control</span>
          </div>
          <div className="flex items-center gap-4">
            <span>Dedicated to children, pets, and food hygiene safety.</span>
            <a href="/owner/login" data-testid="owner-login-link" className="text-[#a89988] hover:text-[#fcfaf6] transition-colors underline underline-offset-4">Owner</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
